import * as React from 'react';

type SizeTarget =
  | HTMLElement
  | null
  | React.MutableRefObject<HTMLElement | null>;

export const useSize = (target: SizeTarget) => {
  const [size, setSize] = React.useState<DOMRect>();
  const rawElement = target && 'current' in target ? target.current : target;

  React.useLayoutEffect(() => {
    const element = target && 'current' in target ? target.current : target;
    if (!element) {
      return;
    }

    const update = () => {
      const rect = element.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setSize(rect);
      }
    };

    update();

    const observer = new ResizeObserver(() => {
      update();
    });
    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [target, rawElement]);

  return size;
};
