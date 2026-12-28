'use client';

import { frameHeaderHeight, type VirtualConsoleControl } from '../virtual-console-document';
import { controlFontStyle } from '../virtual-console-fonts';
import classes from './frame-control.module.css';
import type { VirtualConsoleControlProperties } from './virtual-console-control-properties';

const SOLO_BORDER_COLOR = '#ff0000';

/** A solo frame always has a red border, whatever border it is set to. */
const frameBorder = ({ solo, borderWidth = 0, borderColor = '#000000' }: VirtualConsoleControl) =>
  solo ? `${Math.max(borderWidth, 1)}px solid ${SOLO_BORDER_COLOR}` : `${borderWidth}px solid ${borderColor}`;

const FrameControl = ({
  control,
  selected = false,
  dropTarget = false,
  liftOverflow = false,
  children,
}: VirtualConsoleControlProperties) => {
  return (
    <div
      className={`${classes.frame}${selected ? ` ${classes.selected}` : ''}${dropTarget ? ` ${classes.dropTarget}` : ''}${liftOverflow ? ` ${classes.liftOverflow}` : ''}`}
      data-drop-target={dropTarget ? 'true' : undefined}
      data-testid="virtual-console-frame"
      style={{
        backgroundColor: control.backgroundColor,
        border: frameBorder(control),
      }}
    >
      {control.showHeader === false ? null : (
        <div
          className={classes.header}
          data-testid="virtual-console-frame-header"
          style={{ height: frameHeaderHeight(control), ...controlFontStyle(control) }}
        >
          <span className={classes.label}>{control.label}</span>
        </div>
      )}
      <div className={classes.body} data-testid="virtual-console-frame-client">
        {children}
      </div>
    </div>
  );
};

export default FrameControl;
