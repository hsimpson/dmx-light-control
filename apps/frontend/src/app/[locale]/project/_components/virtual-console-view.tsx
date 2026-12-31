'use client';

import { Loading } from '@/components/loading';
import { getDmxWebsocketClient } from '@/lib/dmx/dmx-socket-connector';
import { globalMessages } from '@/lib/i18n/global-messages';
import { useTranslation } from '@/lib/i18n/use-translation';
import {
  GetProjectDocument,
  GetProjectVirtualConsoleDocument,
  UpdateProjectVirtualConsoleDocument,
} from '@/shared/types/graphql/graphql';
import { skipToken, useMutation, useQuery } from '@apollo/client/react';
import { ActionIcon, Box, Group, Tabs } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { ArrowsOutIcon, PlusIcon, XIcon } from '@phosphor-icons/react';
import { useParams } from 'next/navigation';
import { KeyboardEvent, PointerEvent, useEffect, useMemo, useRef, useState, type DragEvent } from 'react';
import VirtualConsoleChannelSidebar, { type BindingPatch } from './virtual-console-channel-sidebar';
import {
  notifyVirtualConsoleSaved,
  reloadVirtualConsolePlayWindow,
  virtualConsoleReloadChannel,
} from './virtual-console-reload';
import VirtualConsoleControlTree from './virtual-console-control-tree';
import {
  cloneControlForPaste,
  cloneVirtualConsoleDocument,
  virtualConsoleDocumentToInput,
  createControl,
  createDefaultVirtualConsoleDocument,
  extractControl,
  findControl,
  findControlAbsolutePosition,
  findControlParentId,
  findDropTarget,
  findFrameOrigin,
  insertControlInTree,
  beatBarOf,
  patchAudioBar,
  reparentControl,
  resizedControlBounds,
  snapControlBounds,
  snapToGrid,
  updateControlInTree,
  VIRTUAL_CONSOLE_DEFAULT_SNAP,
  VIRTUAL_CONSOLE_PALETTE_MIME,
  type VirtualConsoleControl,
  type VirtualConsoleDocument,
  type VirtualConsoleResizeHandle,
} from './virtual-console-document';
import VirtualConsoleShowSheet from './virtual-console-show-sheet';
import VirtualConsoleSidebar, { type VirtualConsoleSelection } from './virtual-console-sidebar';
import classes from './virtual-console-view.module.css';

type VirtualConsoleViewProperties = {
  projectPublicId: string;
  mode?: 'edit' | 'play';
};

const SPLITTER_PX = 6;
const DEFAULT_SIDEBAR_PX = 320;
const MIN_PANE_PX = 220;
const MIN_CANVAS_PX = 160;

type VirtualConsoleSplitPane = 'channel' | 'sidebar';

const documentsEqual = (left: VirtualConsoleDocument, right: VirtualConsoleDocument) =>
  JSON.stringify(left) === JSON.stringify(right);

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const toDocument = (value: VirtualConsoleDocument | null | undefined): VirtualConsoleDocument => {
  if (!value || !Array.isArray(value.pages) || value.pages.length < 1) {
    return createDefaultVirtualConsoleDocument();
  }
  const cloned = cloneVirtualConsoleDocument(value);
  return { ...cloned, snap: cloned.snap ?? VIRTUAL_CONSOLE_DEFAULT_SNAP };
};

const VirtualConsoleView = ({ projectPublicId, mode = 'edit' }: VirtualConsoleViewProperties) => {
  const { t } = useTranslation();
  const params = useParams<{ locale?: string }>();
  const canvasRef = useRef<HTMLDivElement>(null);
  const clipboardRef = useRef<VirtualConsoleControl | null>(null);
  const pastePointerRef = useRef<{ x: number; y: number } | null>(null);
  const splitRef = useRef<HTMLDivElement>(null);
  const splitDraggingRef = useRef<VirtualConsoleSplitPane | null>(null);
  const [channelWidth, setChannelWidth] = useState(DEFAULT_SIDEBAR_PX);
  const [sidebarWidth, setSidebarWidth] = useState(DEFAULT_SIDEBAR_PX);
  const { data, loading: projectLoading } = useQuery(
    GetProjectDocument,
    projectPublicId && mode === 'edit' ? { variables: { publicId: projectPublicId } } : skipToken,
  );
  // Not the whole project: the backend stalls its DMX output while it loads a large one, also during a show.
  const {
    data: playData,
    loading: playLoading,
    refetch,
  } = useQuery(
    GetProjectVirtualConsoleDocument,
    projectPublicId && mode === 'play' ? { variables: { publicId: projectPublicId } } : skipToken,
  );
  const savedConsole = mode === 'play' ? playData?.projectVirtualConsole : data?.project?.virtualConsole;
  const [updateVirtualConsole] = useMutation(UpdateProjectVirtualConsoleDocument, {
    refetchQueries: [{ query: GetProjectDocument, variables: { publicId: projectPublicId } }],
  });

  const saved = useMemo(() => toDocument(savedConsole as VirtualConsoleDocument | null | undefined), [savedConsole]);
  // Play mode runs the saved console only: the backend plays what is stored, not unsaved edits.
  const [edits, setEdits] = useState<VirtualConsoleDocument | null>(null);
  const draft = edits ?? saved;
  const [selection, setSelection] = useState<VirtualConsoleSelection>({ kind: 'canvas' });
  // Keyed by control, so selecting another audio control starts at its volume bar.
  const [audioBarSelection, setAudioBarSelection] = useState({ controlId: '', index: 0 });
  const [saving, setSaving] = useState(false);
  const [pageOverride, setPageOverride] = useState<string | null>(null);
  const activePageId = pageOverride ?? draft.pages[0]?.id ?? null;
  const [dropTargetControlId, setDropTargetControlId] = useState<string | null>(null);
  const [draggingControlId, setDraggingControlId] = useState<string | null>(null);
  const [dropHighlightActive, setDropHighlightActive] = useState(false);
  const canvasIsDropTarget = dropHighlightActive && dropTargetControlId === null;
  const draftRef = useRef(draft);
  const dragRef = useRef<{
    id: string;
    pageId: string;
    pointerId: number;
    originX: number;
    originY: number;
    startX: number;
    startY: number;
    startAbsX: number;
    startAbsY: number;
    startParentId: string | null;
    startWidth: number;
    startHeight: number;
    handle: VirtualConsoleResizeHandle | null;
  } | null>(null);

  const setDraft = (updater: (current: VirtualConsoleDocument) => VirtualConsoleDocument) => {
    setEdits(current => updater(current ?? saved));
  };

  useEffect(() => {
    draftRef.current = draft;
  }, [draft]);

  useEffect(() => {
    if (mode !== 'play') {
      return;
    }
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        void refetch();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [mode, refetch]);

  useEffect(() => {
    if (mode !== 'play' || typeof BroadcastChannel === 'undefined') {
      return;
    }
    const channel = new BroadcastChannel(virtualConsoleReloadChannel(projectPublicId));
    channel.onmessage = () => {
      reloadVirtualConsolePlayWindow();
    };
    return () => {
      channel.close();
    };
  }, [mode, projectPublicId]);

  const activePage = draft.pages.find(page => page.id === activePageId) ?? draft.pages[0];
  const selectedControl =
    selection.kind === 'control' && activePage ? findControl(activePage.controls, selection.controlId) : undefined;
  const selectedPage = selection.kind === 'page' ? draft.pages.find(page => page.id === selection.pageId) : undefined;
  const dirty = !documentsEqual(draft, saved);

  const patchActivePageControls = (controls: VirtualConsoleDocument['pages'][number]['controls']) => {
    if (!activePage) {
      return;
    }
    setDraft(current => ({
      ...current,
      pages: current.pages.map(page => (page.id === activePage.id ? { ...page, controls } : page)),
    }));
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDropTargetControlId(null);
    setDropHighlightActive(false);
    setDraggingControlId(null);
    if (mode !== 'edit' || !activePage || !canvasRef.current) {
      return;
    }
    const type = event.dataTransfer.getData(VIRTUAL_CONSOLE_PALETTE_MIME);
    if (
      type !== 'frame' &&
      type !== 'slider' &&
      type !== 'button' &&
      type !== 'audioTriggers' &&
      type !== 'globalTap' &&
      type !== 'globalFade' &&
      type !== 'masterDimmer' &&
      type !== 'show'
    ) {
      return;
    }
    const bounds = canvasRef.current.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    const target = findDropTarget(activePage.controls, x, y);
    const snap = draft.snap ?? VIRTUAL_CONSOLE_DEFAULT_SNAP;
    const control = createControl(type, snapToGrid(target.localX, snap), snapToGrid(target.localY, snap));
    patchActivePageControls(insertControlInTree(activePage.controls, target.parentId, control));
    setSelection({ kind: 'control', controlId: control.id });
  };

  const handleMovePointerDown = (controlId: string, event: PointerEvent<HTMLDivElement>) => {
    if (mode !== 'edit' || !activePage) {
      return;
    }
    event.stopPropagation();
    const control = findControl(activePage.controls, controlId);
    if (!control) {
      return;
    }
    setEdits(current => current ?? saved);
    setDraggingControlId(controlId);
    setDropHighlightActive(true);
    if (canvasRef.current) {
      const bounds = canvasRef.current.getBoundingClientRect();
      const target = findDropTarget(
        activePage.controls,
        event.clientX - bounds.left,
        event.clientY - bounds.top,
        controlId,
      );
      setDropTargetControlId(target.parentId);
    }
    const absolute = findControlAbsolutePosition(activePage.controls, controlId) ?? { x: control.x, y: control.y };
    dragRef.current = {
      id: controlId,
      pageId: activePage.id,
      pointerId: event.pointerId,
      originX: event.clientX,
      originY: event.clientY,
      startX: control.x,
      startY: control.y,
      startAbsX: absolute.x,
      startAbsY: absolute.y,
      startParentId: findControlParentId(activePage.controls, controlId) ?? null,
      startWidth: control.width,
      startHeight: control.height,
      handle: null,
    };
    if (typeof event.currentTarget.setPointerCapture === 'function') {
      event.currentTarget.setPointerCapture(event.pointerId);
    }
  };

  const handleResizePointerDown = (
    controlId: string,
    handle: VirtualConsoleResizeHandle,
    event: PointerEvent<HTMLDivElement>,
  ) => {
    if (mode !== 'edit' || !activePage) {
      return;
    }
    event.stopPropagation();
    const control = findControl(activePage.controls, controlId);
    if (!control) {
      return;
    }
    setEdits(current => current ?? saved);
    setDraggingControlId(controlId);
    setDropHighlightActive(false);
    setDropTargetControlId(null);
    const absolute = findControlAbsolutePosition(activePage.controls, controlId) ?? { x: control.x, y: control.y };
    dragRef.current = {
      id: controlId,
      pageId: activePage.id,
      pointerId: event.pointerId,
      originX: event.clientX,
      originY: event.clientY,
      startX: control.x,
      startY: control.y,
      startAbsX: absolute.x,
      startAbsY: absolute.y,
      startParentId: findControlParentId(activePage.controls, controlId) ?? null,
      startWidth: control.width,
      startHeight: control.height,
      handle,
    };
    if (typeof event.currentTarget.setPointerCapture === 'function') {
      event.currentTarget.setPointerCapture(event.pointerId);
    }
  };

  useEffect(() => {
    const onMove = (event: globalThis.PointerEvent) => {
      const drag = dragRef.current;
      if (event.pointerId !== drag?.pointerId) {
        return;
      }
      const dx = event.clientX - drag.originX;
      const dy = event.clientY - drag.originY;
      const snap = draftRef.current.snap ?? VIRTUAL_CONSOLE_DEFAULT_SNAP;
      const patch = drag.handle
        ? snapControlBounds(
            resizedControlBounds(
              { x: drag.startX, y: drag.startY, width: drag.startWidth, height: drag.startHeight },
              dx,
              dy,
              drag.handle,
            ),
            snap,
          )
        : { x: snapToGrid(drag.startX + dx, snap), y: snapToGrid(drag.startY + dy, snap) };
      setEdits(current => {
        if (!current) {
          return current;
        }
        return {
          ...current,
          pages: current.pages.map(candidate =>
            candidate.id === drag.pageId
              ? { ...candidate, controls: updateControlInTree(candidate.controls, drag.id, patch) }
              : candidate,
          ),
        };
      });
      if (drag.handle) {
        setDropTargetControlId(null);
        return;
      }
      const bounds = canvasRef.current?.getBoundingClientRect();
      const page = draftRef.current.pages.find(candidate => candidate.id === drag.pageId);
      if (!bounds || !page) {
        return;
      }
      const target = findDropTarget(page.controls, event.clientX - bounds.left, event.clientY - bounds.top, drag.id);
      setDropTargetControlId(target.parentId);
      setDropHighlightActive(true);
    };
    const onUp = (event: globalThis.PointerEvent) => {
      const drag = dragRef.current;
      if (event.pointerId !== drag?.pointerId) {
        return;
      }
      if (!drag.handle) {
        const bounds = canvasRef.current?.getBoundingClientRect();
        const page = draftRef.current.pages.find(candidate => candidate.id === drag.pageId);
        if (bounds && page) {
          const target = findDropTarget(
            page.controls,
            event.clientX - bounds.left,
            event.clientY - bounds.top,
            drag.id,
          );
          if (target.parentId !== drag.startParentId) {
            const origin = findFrameOrigin(page.controls, target.parentId);
            const dx = event.clientX - drag.originX;
            const dy = event.clientY - drag.originY;
            const snap = draftRef.current.snap ?? VIRTUAL_CONSOLE_DEFAULT_SNAP;
            setEdits(current => {
              if (!current) {
                return current;
              }
              return {
                ...current,
                pages: current.pages.map(candidate =>
                  candidate.id === drag.pageId
                    ? {
                        ...candidate,
                        controls: reparentControl(
                          candidate.controls,
                          drag.id,
                          target.parentId,
                          snapToGrid(drag.startAbsX + dx - origin.x, snap),
                          snapToGrid(drag.startAbsY + dy - origin.y, snap),
                        ),
                      }
                    : candidate,
                ),
              };
            });
          }
        }
      }
      dragRef.current = null;
      setDropTargetControlId(null);
      setDropHighlightActive(false);
      setDraggingControlId(null);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, []);

  const handleAddPage = () => {
    const nextIndex = draft.pages.length + 1;
    const page = { id: crypto.randomUUID(), name: `Page ${nextIndex}`, controls: [] };
    setDraft(current => ({ ...current, pages: [...current.pages, page] }));
    setPageOverride(page.id);
    setSelection({ kind: 'page', pageId: page.id });
  };

  const handleDeleteControl = () => {
    if (mode !== 'edit' || !activePage || selection.kind !== 'control') {
      return;
    }
    patchActivePageControls(extractControl(activePage.controls, selection.controlId).controls);
    setSelection({ kind: 'canvas' });
  };

  const handlePaste = () => {
    const source = clipboardRef.current;
    if (mode !== 'edit' || !activePage || !source) {
      return false;
    }
    const parentId = selectedControl?.type === 'frame' ? selectedControl.id : null;
    const origin = findFrameOrigin(activePage.controls, parentId);
    const pointer = pastePointerRef.current;
    const localX = pointer ? pointer.x - origin.x : 0;
    const localY = pointer ? pointer.y - origin.y : 0;
    const snap = draft.snap ?? VIRTUAL_CONSOLE_DEFAULT_SNAP;
    const pasted = {
      ...cloneControlForPaste(source),
      x: snapToGrid(localX, snap),
      y: snapToGrid(localY, snap),
    };
    patchActivePageControls(insertControlInTree(activePage.controls, parentId, pasted));
    setSelection({ kind: 'control', controlId: pasted.id });
    return true;
  };

  useEffect(() => {
    if (mode !== 'edit') {
      return;
    }
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      const target = event.target;
      if (target instanceof HTMLElement) {
        const tag = target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable) {
          return;
        }
      }
      const command = event.ctrlKey || event.metaKey;
      if (command && (event.key === 'c' || event.key === 'C')) {
        if (!selectedControl) {
          return;
        }
        event.preventDefault();
        clipboardRef.current = structuredClone(selectedControl);
        return;
      }
      if (command && (event.key === 'v' || event.key === 'V')) {
        if (handlePaste()) {
          event.preventDefault();
        }
        return;
      }
      if (event.key !== 'Delete' && event.key !== 'Backspace') {
        return;
      }
      if (selection.kind !== 'control') {
        return;
      }
      event.preventDefault();
      handleDeleteControl();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  });

  const handleDeletePage = (pageId: string) => {
    if (draft.pages.length <= 1) {
      return;
    }
    const remaining = draft.pages.filter(page => page.id !== pageId);
    setDraft(current => ({ ...current, pages: remaining }));
    const nextId = remaining[0]?.id ?? null;
    setPageOverride(nextId);
    setSelection({ kind: 'canvas' });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateVirtualConsole({
        variables: {
          input: {
            publicId: projectPublicId,
            virtualConsole: virtualConsoleDocumentToInput(draft),
          },
        },
      });
      setEdits(null);
      notifyVirtualConsoleSaved(projectPublicId);
      notifications.show({
        color: 'green',
        title: t(globalMessages.success),
        message: t({ id: 'ProjectDetail.virtualConsole.saveSuccess', defaultMessage: 'Virtual console saved' }),
      });
    } catch {
      notifications.show({
        color: 'red',
        title: t(globalMessages.error),
        message: t({ id: 'ProjectDetail.virtualConsole.saveError', defaultMessage: 'Failed to save virtual console' }),
      });
    } finally {
      setSaving(false);
    }
  };

  const handlePopOut = () => {
    const locale = params.locale ?? 'de';
    window.open(`/${locale}/project/${projectPublicId}/console/popout`, 'virtual-console', 'noopener,noreferrer');
  };

  const functions = (data?.project?.projectFunctions ?? []).map(({ publicId, name }) => ({ publicId, name }));
  const audioBars = selectedControl?.type === 'audioTriggers' ? (selectedControl.audioBars ?? []) : [];
  const audioBarIndex = audioBarSelection.controlId === selectedControl?.id ? audioBarSelection.index : 0;
  // The index right after the band bars selects the beat bar.
  const selectedBarIndex = Math.min(audioBarIndex, audioBars.length);
  const selectedBar = audioBars[selectedBarIndex];
  const selectedBeatBar =
    selectedControl?.type === 'audioTriggers' && selectedBarIndex === audioBars.length
      ? beatBarOf(selectedControl)
      : undefined;
  const barKind = selectedBar?.mode === 'none' ? undefined : selectedBar?.mode;
  const channelControl =
    (selectedControl?.type === 'button' && selectedControl.buttonMode !== 'blackout') ||
    selectedControl?.type === 'slider'
      ? selectedControl
      : undefined;
  const channelTarget = channelControl ?? selectedBeatBar ?? (barKind ? selectedBar : undefined);
  const showChannelSidebar = channelTarget !== undefined;

  const applyPaneWidth = (pane: VirtualConsoleSplitPane, clientX: number) => {
    const split = splitRef.current;
    if (!split) {
      return;
    }
    const rect = split.getBoundingClientRect();
    const other = pane === 'sidebar' ? (showChannelSidebar ? channelWidth : 0) : sidebarWidth;
    const splitters = (showChannelSidebar ? 2 : 1) * SPLITTER_PX;
    const max = Math.max(MIN_PANE_PX, rect.width - other - splitters - MIN_CANVAS_PX);
    const next = pane === 'sidebar' ? rect.right - clientX : rect.right - clientX - sidebarWidth - SPLITTER_PX;
    const width = clamp(next, MIN_PANE_PX, max);
    if (pane === 'sidebar') {
      setSidebarWidth(width);
      return;
    }
    setChannelWidth(width);
  };

  const paneFromEvent = (event: { currentTarget: EventTarget | null }): VirtualConsoleSplitPane =>
    event.currentTarget instanceof HTMLElement && event.currentTarget.dataset.pane === 'channel'
      ? 'channel'
      : 'sidebar';

  const handleSplitterPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    const pane = paneFromEvent(event);
    splitDraggingRef.current = pane;
    if (typeof event.currentTarget.setPointerCapture === 'function') {
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    applyPaneWidth(pane, event.clientX);
  };

  const handleSplitterPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const pane = paneFromEvent(event);
    if (splitDraggingRef.current !== pane) {
      return;
    }
    applyPaneWidth(pane, event.clientX);
  };

  const handleSplitterPointerUp = () => {
    splitDraggingRef.current = null;
  };

  const handleSplitterKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') {
      return;
    }
    event.preventDefault();
    const split = splitRef.current;
    if (!split) {
      return;
    }
    const pane = paneFromEvent(event);
    const rect = split.getBoundingClientRect();
    const delta = event.key === 'ArrowLeft' ? -16 : 16;
    const currentX =
      pane === 'sidebar' ? rect.right - sidebarWidth : rect.right - sidebarWidth - SPLITTER_PX - channelWidth;
    applyPaneWidth(pane, currentX + delta);
  };

  if ((projectLoading && !data) || (playLoading && !playData)) {
    return <Loading />;
  }

  const pagesPane = (
    <div className={classes.pagesPane}>
      <Group gap="xs" justify="space-between" px={mode === 'play' ? 'xs' : undefined} wrap="nowrap">
        <Tabs
          style={{ flex: 1, minWidth: 0 }}
          value={activePage?.id}
          onChange={value => {
            if (!value) {
              return;
            }
            setPageOverride(value);
            setSelection({ kind: 'page', pageId: value });
          }}
        >
          <Tabs.List>
            {draft.pages.map(page => (
              <Tabs.Tab aria-label={page.name} key={page.id} value={page.id}>
                <Group gap={6} wrap="nowrap">
                  <span aria-hidden>{page.name}</span>
                  {mode === 'edit' && draft.pages.length > 1 ? (
                    <ActionIcon
                      aria-label={t({
                        id: 'ProjectDetail.virtualConsole.deletePage',
                        defaultMessage: 'Delete page',
                      })}
                      color="gray"
                      component="span"
                      size="xs"
                      variant="subtle"
                      onClick={event => {
                        event.stopPropagation();
                        handleDeletePage(page.id);
                      }}
                    >
                      <XIcon weight="bold" />
                    </ActionIcon>
                  ) : null}
                </Group>
              </Tabs.Tab>
            ))}
            {mode === 'edit' ? (
              <ActionIcon
                aria-label={t({ id: 'ProjectDetail.virtualConsole.addPage', defaultMessage: 'Add page' })}
                ml="xs"
                mt={4}
                variant="subtle"
                onClick={handleAddPage}
              >
                <PlusIcon weight="bold" />
              </ActionIcon>
            ) : null}
          </Tabs.List>
        </Tabs>
        {mode === 'play' ? (
          <ActionIcon
            aria-label={t({ id: 'ProjectDetail.virtualConsole.fullscreen', defaultMessage: 'Fullscreen' })}
            variant="subtle"
            onClick={() => {
              void (document.fullscreenElement
                ? document.exitFullscreen()
                : document.documentElement.requestFullscreen());
            }}
          >
            <ArrowsOutIcon weight="duotone" />
          </ActionIcon>
        ) : null}
      </Group>

      <div className={classes.workspace} data-testid="virtual-console-workspace">
        <div
          ref={canvasRef}
          className={`${classes.canvas}${canvasIsDropTarget ? ` ${classes.canvasDropTarget ?? ''}` : ''}`}
          data-drop-target={canvasIsDropTarget ? 'true' : undefined}
          data-testid="virtual-console-canvas"
          style={{ height: draft.height, minHeight: '100%', minWidth: '100%', width: draft.width }}
          onPointerMove={event => {
            if (!canvasRef.current) {
              return;
            }
            const bounds = canvasRef.current.getBoundingClientRect();
            pastePointerRef.current = {
              x: event.clientX - bounds.left,
              y: event.clientY - bounds.top,
            };
          }}
          onClick={() => {
            if (mode === 'edit') {
              setSelection({ kind: 'canvas' });
            }
          }}
          onDragLeave={event => {
            const related = event.relatedTarget;
            if (related instanceof Node && canvasRef.current?.contains(related)) {
              return;
            }
            setDropTargetControlId(null);
            setDropHighlightActive(false);
          }}
          onDragOver={event => {
            event.preventDefault();
            if (mode !== 'edit' || !activePage || !canvasRef.current) {
              return;
            }
            const bounds = canvasRef.current.getBoundingClientRect();
            const target = findDropTarget(activePage.controls, event.clientX - bounds.left, event.clientY - bounds.top);
            setDropTargetControlId(target.parentId);
            setDropHighlightActive(true);
          }}
          onDrop={handleDrop}
        >
          {activePage ? (
            <VirtualConsoleControlTree
              controls={activePage.controls}
              draggingControlId={draggingControlId}
              dropTargetControlId={dropTargetControlId}
              mode={mode}
              selectedControlId={selection.kind === 'control' ? selection.controlId : null}
              onSelectControl={id => {
                setSelection({ kind: 'control', controlId: id });
              }}
              onMovePointerDown={handleMovePointerDown}
              onPlayValue={(control, rawValue) => {
                if (mode !== 'play') {
                  return;
                }
                getDmxWebsocketClient()?.sendControlValue(control.id, rawValue);
              }}
              onResizePointerDown={handleResizePointerDown}
            />
          ) : null}
        </div>
      </div>
    </div>
  );

  const patchSelectedControl = (patch: Partial<VirtualConsoleControl>) => {
    if (!activePage || selection.kind !== 'control') {
      return;
    }
    patchActivePageControls(updateControlInTree(activePage.controls, selection.controlId, patch));
  };
  const patchChannelTarget = (patch: BindingPatch) => {
    if (channelControl) {
      patchSelectedControl(patch);
    } else if (selectedBeatBar) {
      patchSelectedControl({
        // Keeps threshold and timing; the export name belongs to the previous function.
        beatBar: { ...selectedBeatBar, functionName: undefined, functionPublicId: patch.functionPublicId },
      });
    } else {
      patchSelectedControl({ audioBars: patchAudioBar(audioBars, selectedBarIndex, patch) });
    }
  };

  return (
    <Box
      className={mode === 'play' ? classes.popoutRoot : classes.root}
      display="flex"
      flex={1}
      h="100%"
      mih={0}
      style={{ flexDirection: 'column' }}
    >
      {mode === 'play' ? (
        <>
          {pagesPane}
          <VirtualConsoleShowSheet projectPublicId={projectPublicId} />
        </>
      ) : (
        <div
          ref={splitRef}
          className={classes.split}
          data-testid="virtual-console-split"
          style={{
            gridTemplateColumns: channelTarget
              ? `minmax(0, 1fr) ${SPLITTER_PX}px ${channelWidth}px ${SPLITTER_PX}px ${sidebarWidth}px`
              : `minmax(0, 1fr) ${SPLITTER_PX}px ${sidebarWidth}px`,
          }}
        >
          {pagesPane}
          {channelTarget ? (
            <div
              aria-label={t({
                id: 'ProjectDetail.virtualConsole.resizeChannelSidebar',
                defaultMessage: 'Resize channel sidebar',
              })}
              aria-orientation="vertical"
              aria-valuemax={2000}
              aria-valuemin={MIN_PANE_PX}
              aria-valuenow={channelWidth}
              className={classes.splitter}
              data-pane="channel"
              role="separator"
              tabIndex={0}
              onKeyDown={handleSplitterKeyDown}
              onPointerDown={handleSplitterPointerDown}
              onPointerMove={handleSplitterPointerMove}
              onPointerUp={handleSplitterPointerUp}
            />
          ) : null}
          {channelTarget ? (
            <VirtualConsoleChannelSidebar
              control={channelTarget}
              fixedKind={channelControl ? undefined : selectedBeatBar ? 'function' : barKind}
              fixtures={data?.project?.projectFixtures ?? []}
              functions={functions}
              onPatch={patchChannelTarget}
            />
          ) : null}
          <div
            aria-label={t({ id: 'ProjectDetail.virtualConsole.resizePanels', defaultMessage: 'Resize panels' })}
            aria-orientation="vertical"
            aria-valuemax={2000}
            aria-valuemin={MIN_PANE_PX}
            aria-valuenow={sidebarWidth}
            className={classes.splitter}
            data-pane="sidebar"
            role="separator"
            tabIndex={0}
            onKeyDown={handleSplitterKeyDown}
            onPointerDown={handleSplitterPointerDown}
            onPointerMove={handleSplitterPointerMove}
            onPointerUp={handleSplitterPointerUp}
          />
          <VirtualConsoleSidebar
            functions={functions}
            projectPublicId={projectPublicId}
            dirty={dirty}
            document={draft}
            saving={saving}
            selectedControl={selectedControl}
            selectedPage={selectedPage}
            selection={selection}
            onCanvasSizeChange={(field, value) => {
              setDraft(current => ({ ...current, [field]: value }));
            }}
            audioBarIndex={selectedBarIndex}
            onAudioBarIndexChange={index => {
              setAudioBarSelection({ controlId: selectedControl?.id ?? '', index });
            }}
            onControlPatch={patchSelectedControl}
            onDeleteControl={handleDeleteControl}
            onPageNameChange={name => {
              if (!selectedPage) {
                return;
              }
              setDraft(current => ({
                ...current,
                pages: current.pages.map(page => (page.id === selectedPage.id ? { ...page, name } : page)),
              }));
            }}
            onPopOut={handlePopOut}
            onSave={() => {
              void handleSave();
            }}
            onSelectCanvas={() => {
              setSelection({ kind: 'canvas' });
            }}
          />
        </div>
      )}
    </Box>
  );
};

export default VirtualConsoleView;
