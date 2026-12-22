const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const mapRecords = (value: unknown, upgrade: (record: Record<string, unknown>) => unknown): unknown =>
  Array.isArray(value) ? value.map((entry: unknown) => (isRecord(entry) ? upgrade(entry) : entry)) : value;

const upgradeControl = (control: Record<string, unknown>): unknown => ({
  ...control,
  ...(typeof control.functionPublicId === 'string' ? { functionPublicIds: [control.functionPublicId] } : {}),
  children: mapRecords(control.children, upgradeControl),
});

/**
 * Export files up to schema version 15 hold one `functionPublicId` per button. Runs on the raw document, because the
 * whitelisting validation drops fields the DTO no longer has.
 */
export function upgradeButtonFunctions(document: unknown): unknown {
  if (!isRecord(document)) return document;
  const upgradePage = (page: Record<string, unknown>) => ({
    ...page,
    controls: mapRecords(page.controls, upgradeControl),
  });
  const upgradeProject = (project: Record<string, unknown>) =>
    isRecord(project.virtualConsole)
      ? {
          ...project,
          virtualConsole: { ...project.virtualConsole, pages: mapRecords(project.virtualConsole.pages, upgradePage) },
        }
      : project;
  return { ...document, projects: mapRecords(document.projects, upgradeProject) };
}
