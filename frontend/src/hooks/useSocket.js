import SocketService from "API/SocketService";
import { useEffect } from "react";

const useSocket = ({ userId, role, handlers = {} }) => {
  useEffect(() => {
    if (!userId || !role) return;

    SocketService.connect(userId, role);

    const unsubscribers = Object.entries(handlers).map(([event, handler]) =>
      SocketService.on(event, handler),
    );

    return () => {
      unsubscribers.forEach((unsub) => unsub());
    };
  }, [userId, role]);
};

export default useSocket;
