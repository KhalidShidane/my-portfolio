import { useCallback, useRef, useState } from 'react';
import { Button } from '@/components/common';
import Dialog from '../Dialog';
import { ConfirmContext } from '../../context/contexts';

/**
 * Promise-based confirmation dialog:
 *   const confirm = useConfirm();
 *   if (await confirm({ title, message, confirmLabel, danger: true })) { … }
 */
export default function ConfirmProvider({ children }) {
  const [request, setRequest] = useState(null);
  const resolver = useRef(null);

  const confirm = useCallback(
    (options) =>
      new Promise((resolve) => {
        resolver.current = resolve;
        setRequest(options);
      }),
    [],
  );

  const settle = (answer) => {
    resolver.current?.(answer);
    resolver.current = null;
    setRequest(null);
  };

  return (
    <ConfirmContext value={confirm}>
      {children}
      <Dialog
        open={Boolean(request)}
        onClose={() => settle(false)}
        role="alertdialog"
        title={request?.title ?? ''}
        description={request?.message}
        footer={
          <>
            <Button variant="secondary" onClick={() => settle(false)}>
              {request?.cancelLabel ?? 'Cancel'}
            </Button>
            <Button variant={request?.danger ? 'danger' : 'primary'} onClick={() => settle(true)}>
              {request?.confirmLabel ?? 'Confirm'}
            </Button>
          </>
        }
      >
        {request?.details && <div className="text-sm text-muted">{request.details}</div>}
      </Dialog>
    </ConfirmContext>
  );
}
