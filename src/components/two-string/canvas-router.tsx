import {DefinitionVersionMap} from '@the-via/reader';
import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {shallowEqual} from 'react-redux';
import {
  getCustomDefinitions,
  getSelectedDefinition,
} from 'src/store/definitionsSlice';
import {useAppDispatch, useAppSelector} from 'src/store/hooks';
import {
  clearSelectedKey,
  getConfigureKeyboardIsSelectable,
  getLoadProgress,
  updateSelectedKey,
} from 'src/store/keymapSlice';
import {
  getDesignDefinitionVersion,
  getStageHeight,
} from 'src/store/settingsSlice';
import {OVERRIDE_HID_CHECK} from 'src/utils/override';
import {useSize} from 'src/utils/use-size';
import styled from 'styled-components';
import {useLocation} from 'wouter';
import {ConfigureKeyboard} from '../n-links/keyboard/configure';
import {Design} from '../n-links/keyboard/design';
import {Test} from '../n-links/keyboard/test';
import {
  DEFAULT_STAGE_HEIGHT,
  StageResizeHandle,
} from '../stage/stage-shell';

const KeyboardBG = styled.div<{
  onClick: () => void;
  $visible: boolean;
}>`
  position: absolute;
  inset: 0;
  background: var(--bg_outside-accent);
  opacity: ${(props) => (props.$visible ? 1 : 0)};
`;

const KeyboardRouteGroup = styled.div<{
  $position: number;
}>`
  position: absolute;
  left: 0;
  transform: translateX(${(p) => p.$position * 100}vw);
  height: 100%;
  width: 100vw;
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
`;

export const CanvasRouter = () => {
  const [path] = useLocation();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [containerEl, setContainerEl] = useState<HTMLDivElement | null>(null);
  const attachContainerRef = useCallback((node: HTMLDivElement | null) => {
    containerRef.current = node;
    setContainerEl(node);
  }, []);
  const loadProgress = useAppSelector(getLoadProgress);
  const dispatch = useAppDispatch();
  const containerDimensions = useSize(containerEl);
  const localDefinitions = Object.values(useAppSelector(getCustomDefinitions));
  const selectedDefinition = useAppSelector(getSelectedDefinition);
  const definitionVersion = useAppSelector(getDesignDefinitionVersion);
  const stageHeight = useAppSelector(getStageHeight);
  const showLoader =
    path === '/' && (!selectedDefinition || loadProgress !== 1);
  const versionDefinitions: DefinitionVersionMap[] = useMemo(
    () =>
      localDefinitions.filter(
        (definitionMap) => definitionMap[definitionVersion],
      ),
    [localDefinitions, definitionVersion],
  );
  const hideDesignScene = '/design' === path && !versionDefinitions.length;
  const terrainOnClick = useCallback(() => {
    dispatch(updateSelectedKey(null));
  }, [dispatch]);
  const showAuthorizeButton = 'hid' in navigator || OVERRIDE_HID_CHECK;
  const hideCanvasScene =
    !showAuthorizeButton ||
    [
      '/settings',
      '/errors',
      '/console',
      '/debug',
      '/firmware',
      '/manual',
    ].includes(path) ||
    hideDesignScene ||
    showLoader;
  const configureKeyboardIsSelectable = useAppSelector(
    getConfigureKeyboardIsSelectable,
  );

  if (hideCanvasScene) {
    return null;
  }

  return (
    <>
      <div
        style={{
          height: stageHeight ? `${stageHeight}px` : DEFAULT_STAGE_HEIGHT,
          width: '100%',
          flexShrink: 0,
          position: 'relative',
          overflow: 'hidden',
          zIndex: 2,
        }}
        onClick={(evt) => {
          if ((evt.target as any).nodeName !== 'CANVAS')
            dispatch(clearSelectedKey());
        }}
        ref={attachContainerRef}
      >
        <KeyboardBG onClick={terrainOnClick} $visible={true} />
        <KeyboardGroup
          containerDimensions={containerDimensions}
          configureKeyboardIsSelectable={configureKeyboardIsSelectable}
          loadProgress={loadProgress}
        />
      </div>
      <StageResizeHandle containerRef={containerRef} />
    </>
  );
};

const getRouteX = (route: string) => {
  const configurePosition = 0;
  const spaceMultiplier = 100;
  const testPosition = -spaceMultiplier * 1;
  const designPosition = -spaceMultiplier * 2;
  const debugPosition = -spaceMultiplier * 3;
  const otherPosition = -spaceMultiplier * 3;
  switch (route) {
    case '/debug': {
      return debugPosition;
    }
    case '/design': {
      return designPosition;
    }
    case '/test': {
      return testPosition;
    }
    case '/': {
      return configurePosition;
    }
    default: {
      return otherPosition;
    }
  }
};

const KeyboardGroupContainer = styled.div`
  z-index: 2;
  display: block;
  white-space: nowrap;
  height: 100%;
  background: transparent;
  width: max-content;
  position: absolute;
  top: 0;
  left: 0;
`;

const KeyboardGroup = React.memo((props: any) => {
  const {loadProgress, configureKeyboardIsSelectable, containerDimensions} =
    props;
  const [path] = useLocation();
  const ref = useRef<HTMLDivElement>(null);
  const routeX = getRouteX(path);
  const animation = {
    transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
    transform: `translate(${routeX}vw, 0px)`,
  };

  const addTransition = useCallback(() => {
    if (ref.current) {
      ref.current.style.transition = animation.transition;
    }
  }, [ref.current]);

  const removeTransition = useCallback(() => {
    if (ref.current) {
      ref.current.style.transition = '';
    }
  }, [ref.current]);

  useEffect(() => {
    if (ref.current) {
      ref.current.addEventListener('transitionend', removeTransition);
      ref.current.style.transform = animation.transform;
    }
    return () => {
      if (ref.current) {
        ref.current?.removeEventListener('transitionend', removeTransition);
      }
    };
  }, []);

  useEffect(() => {
    if (ref.current && ref.current.style.transform !== animation.transform) {
      addTransition();
      ref.current.style.transform = animation.transform;
    }
  }, [routeX]);
  return (
    <KeyboardGroupContainer ref={ref}>
      <Keyboards
        configureKeyboardIsSelectable={configureKeyboardIsSelectable}
        loadProgress={loadProgress}
        dimensions={containerDimensions}
      />
    </KeyboardGroupContainer>
  );
}, shallowEqual);

const Keyboards = React.memo((props: any) => {
  const {dimensions, configureKeyboardIsSelectable} = props;
  return (
    <>
      <KeyboardRouteGroup $position={0}>
        <ConfigureKeyboard
          dimensions={dimensions}
          selectable={configureKeyboardIsSelectable}
          nDimension={'2D'}
        />
      </KeyboardRouteGroup>
      <KeyboardRouteGroup $position={1}>
        <Test dimensions={dimensions} nDimension={'2D'} />
      </KeyboardRouteGroup>
      <KeyboardRouteGroup $position={2}>
        <Design dimensions={dimensions} nDimension={'2D'} />
      </KeyboardRouteGroup>
      <KeyboardRouteGroup $position={3}></KeyboardRouteGroup>
    </>
  );
}, shallowEqual);
