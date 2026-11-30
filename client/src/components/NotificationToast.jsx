import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { hideToast } from '../redux/uiSlice';

// Rendered once in RootLayout. Any page can show it with dispatch(showToast('...')).
export default function NotificationToast() {
  const { message, visible, id } = useSelector((state) => state.ui);
  const dispatch = useDispatch();

  useEffect(() => {
    if (!visible) return;

    // 1. Start a 3-second timer that hides the toast.
    const timer = setTimeout(() => {
      dispatch(hideToast());
    }, 3000);

    // 2. CLEANUP: runs before the next effect (every new toast) or when the component leaves.
    // WHY: without it, an old timer could hide a newer message too early.
    return () => clearTimeout(timer);
  }, [id, visible, dispatch]); // id changes on every showToast, even for the same text

  if (!visible) return null;

  return (
    <div className="toast" role="status">
      {message}
    </div>
  );
}
