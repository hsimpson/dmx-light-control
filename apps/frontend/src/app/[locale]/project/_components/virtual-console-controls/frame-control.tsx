'use client';

import { useTranslation } from '@/lib/i18n/use-translation';
import { frameHeaderHeight } from '../virtual-console-document';
import { controlFontStyle } from '../virtual-console-fonts';
import classes from './frame-control.module.css';
import type { VirtualConsoleControlProperties } from './virtual-console-control-properties';

const FrameControl = ({
  control,
  selected = false,
  dropTarget = false,
  liftOverflow = false,
  children,
}: VirtualConsoleControlProperties) => {
  const { t } = useTranslation();
  return (
    <div
      className={`${classes.frame}${selected ? ` ${classes.selected}` : ''}${dropTarget ? ` ${classes.dropTarget}` : ''}${liftOverflow ? ` ${classes.liftOverflow}` : ''}`}
      data-drop-target={dropTarget ? 'true' : undefined}
      data-testid="virtual-console-frame"
      style={{
        backgroundColor: control.backgroundColor,
        border: `${control.borderWidth ?? 0}px solid ${control.borderColor ?? '#000000'}`,
      }}
    >
      <div
        className={classes.header}
        data-testid="virtual-console-frame-header"
        style={{ height: frameHeaderHeight(control), ...controlFontStyle(control) }}
      >
        <span className={classes.label}>{control.label}</span>
        {control.solo ? (
          <span className={classes.soloBadge}>
            {t({ id: 'ProjectDetail.virtualConsole.solo', defaultMessage: 'Solo' })}
          </span>
        ) : null}
      </div>
      <div className={classes.body} data-testid="virtual-console-frame-client">
        {children}
      </div>
    </div>
  );
};

export default FrameControl;
