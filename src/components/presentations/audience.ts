import { useEffect, useRef, useState } from "react";
import { stepCount, useSlides } from "./slides";

export type Position = { index: number; step: number };
const projectorHash = /^#audience-(\d+)-(\d+)$/;
export const isAudience = () => projectorHash.test(location.hash);
const audienceHash = (position: Position) => `#audience-${position.index + 1}-${position.step}`;
type Command = "forward" | "back" | "demo";

function fromWindow(event: MessageEvent, peer: Window | null) {
  return peer && event.source === peer && event.origin === location.origin;
}

export function useProjector(position: Position, command: (action: Command) => void) {
  const [peer, setPeer] = useState<Window | null>(null);
  const [connected, setConnected] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [presenting, setPresenting] = useState(false);

  function open() {
    const popup = window.open(audienceHash(position), "_blank", "popup,width=1100,height=690");
    setBlocked(!popup);
    if (!popup) return;
    setPeer(popup);
    setConnected(false);
    setPresenting(true);
  }

  function end() {
    peer?.close();
    setPeer(null);
    setPresenting(false);
    setConnected(false);
    setBlocked(false);
  }

  useEffect(() => {
    if (!peer) return;
    const close = () => peer.close();
    const watch = window.setInterval(() => {
      if (peer.closed) {
        setPeer(null);
        setConnected(false);
      }
    }, 500);
    window.addEventListener("pagehide", close);
    return () => {
      window.clearInterval(watch);
      close();
      window.removeEventListener("pagehide", close);
    };
  }, [peer]);

  const onCommand = useRef(command);
  useEffect(() => {
    onCommand.current = command;
  }, [command]);
  const { index, step } = position;
  useEffect(() => {
    if (!peer) return;
    const sync = () => peer.postMessage({ type: "position", index, step }, location.origin);
    const receive = (event: MessageEvent) => {
      if (!fromWindow(event, peer)) return;
      switch (event.data) {
        case "ready":
          if (connected) sync();
          else setConnected(true);
          break;
        case "forward":
        case "back":
        case "demo":
          onCommand.current(event.data);
      }
    };
    window.addEventListener("message", receive);
    // A newly loaded projector also requests the current position on its own.
    if (connected) sync();
    else peer.postMessage("connect", location.origin);
    return () => window.removeEventListener("message", receive);
  }, [peer, connected, index, step]);

  return { open, end, presenting, connected, disconnected: !peer, blocked, dismiss: () => setBlocked(false) };
}

export function sendCommand(action: Command) {
  window.opener?.postMessage(action, location.origin);
}

export function useAudience() {
  const slides = useSlides();
  const [position, setPosition] = useState(() => {
    const [, slide, step] = location.hash.match(projectorHash)!;
    const index = Math.max(0, Math.min(slides.length - 1, Number(slide) - 1));
    return {
      index,
      step: Number(step) % stepCount(slides[index]) || 0,
      direction: 0,
    };
  });
  useEffect(() => {
    const ready = () => window.opener?.postMessage("ready", location.origin);
    const receive = (event: MessageEvent) => {
      if (!fromWindow(event, window.opener)) return;
      if (event.data === "connect") return ready();
      if (event.data?.type !== "position") return;
      const { index, step } = event.data;
      if (
        !Number.isInteger(index) ||
        !slides[index] ||
        !Number.isInteger(step) ||
        step < 0 ||
        step >= stepCount(slides[index])
      )
        return;
      history.replaceState(null, "", audienceHash({ index, step }));
      setPosition((old) => ({ index, step, direction: Math.sign(index - old.index) }));
    };
    window.addEventListener("message", receive);
    ready();
    return () => window.removeEventListener("message", receive);
  }, [slides]);
  return position;
}
