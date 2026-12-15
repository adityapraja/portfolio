"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";
import { motion, useReducedMotion } from "motion/react";

const SECTION_ORDER = ["projects", "skills", "stats", "experience", "contact"];

interface SectionSequenceValue {
  activeIndex: number;
  startedHeaders: ReadonlySet<string>;
  completedHeaders: ReadonlySet<string>;
  startHeader: (sectionId: string) => void;
  completeHeader: (sectionId: string) => void;
  completeContent: (sectionId: string) => void;
  skipTo: (sectionId: string) => void;
}

interface SectionSequenceState {
  activeIndex: number;
  startedHeaders: ReadonlySet<string>;
  completedHeaders: ReadonlySet<string>;
  pendingIndex: number | null;
}

type SectionSequenceAction =
  | { type: "start-header"; sectionId: string }
  | { type: "complete-header"; sectionId: string }
  | { type: "complete-content"; sectionId: string }
  | { type: "skip-to"; sectionId: string };

const INITIAL_SEQUENCE_STATE: SectionSequenceState = {
  activeIndex: 0,
  startedHeaders: new Set(),
  completedHeaders: new Set(),
  pendingIndex: null,
};

const SectionSequenceContext = createContext<SectionSequenceValue | null>(null);

function sequenceReducer(
  state: SectionSequenceState,
  action: SectionSequenceAction
): SectionSequenceState {
  if (action.type === "skip-to") {
    const targetIndex = SECTION_ORDER.indexOf(
      action.sectionId === "fastfetch" ? "experience" : action.sectionId
    );
    if (targetIndex < 0) return state;

    if (targetIndex <= state.activeIndex) {
      return state.pendingIndex === null
        ? state
        : { ...state, pendingIndex: null };
    }

    const currentId = SECTION_ORDER[state.activeIndex];
    if (
      currentId &&
      (state.startedHeaders.has(currentId) ||
        state.completedHeaders.has(currentId))
    ) {
      return { ...state, pendingIndex: targetIndex };
    }

    const completedHeaders = new Set(state.completedHeaders);
    SECTION_ORDER.slice(state.activeIndex, targetIndex).forEach((id) =>
      completedHeaders.add(id)
    );
    return {
      ...state,
      activeIndex: targetIndex,
      completedHeaders,
      pendingIndex: null,
    };
  }

  const index = SECTION_ORDER.indexOf(action.sectionId);
  if (index < 0 || index !== state.activeIndex) return state;

  if (action.type === "start-header") {
    if (state.startedHeaders.has(action.sectionId)) return state;
    const startedHeaders = new Set(state.startedHeaders);
    startedHeaders.add(action.sectionId);
    return { ...state, startedHeaders };
  }

  if (action.type === "complete-header") {
    const startedHeaders = new Set(state.startedHeaders);
    const completedHeaders = new Set(state.completedHeaders);
    startedHeaders.add(action.sectionId);
    completedHeaders.add(action.sectionId);
    return { ...state, startedHeaders, completedHeaders };
  }

  const nextIndex = index + 1;
  if (state.pendingIndex !== null && state.pendingIndex > nextIndex) {
    const completedHeaders = new Set(state.completedHeaders);
    SECTION_ORDER.slice(nextIndex, state.pendingIndex).forEach((id) =>
      completedHeaders.add(id)
    );
    return {
      ...state,
      activeIndex: state.pendingIndex,
      completedHeaders,
      pendingIndex: null,
    };
  }

  return {
    ...state,
    activeIndex: nextIndex,
    pendingIndex: null,
  };
}

export function SectionSequenceProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(
    sequenceReducer,
    INITIAL_SEQUENCE_STATE
  );

  const startHeader = useCallback(
    (sectionId: string) => dispatch({ type: "start-header", sectionId }),
    []
  );
  const completeHeader = useCallback((sectionId: string) => {
    dispatch({ type: "complete-header", sectionId });
  }, []);
  const completeContent = useCallback((sectionId: string) => {
    dispatch({ type: "complete-content", sectionId });
  }, []);
  const skipTo = useCallback(
    (sectionId: string) => dispatch({ type: "skip-to", sectionId }),
    []
  );

  const value = useMemo(
    () => ({
      activeIndex: state.activeIndex,
      startedHeaders: state.startedHeaders,
      completedHeaders: state.completedHeaders,
      startHeader,
      completeHeader,
      completeContent,
      skipTo,
    }),
    [state, startHeader, completeHeader, completeContent, skipTo]
  );

  return (
    <SectionSequenceContext.Provider value={value}>
      {children}
    </SectionSequenceContext.Provider>
  );
}

export function useSectionSequence(sectionId: string) {
  const sequence = useContext(SectionSequenceContext);
  const index = SECTION_ORDER.indexOf(sectionId);
  const completeHeaderAction = sequence?.completeHeader;
  const completeContentAction = sequence?.completeContent;
  const startHeaderAction = sequence?.startHeader;
  const startHeader = useMemo(
    () => () => startHeaderAction?.(sectionId),
    [startHeaderAction, sectionId]
  );
  const completeHeader = useMemo(
    () => () => completeHeaderAction?.(sectionId),
    [completeHeaderAction, sectionId]
  );
  const completeContent = useMemo(
    () => () => completeContentAction?.(sectionId),
    [completeContentAction, sectionId]
  );

  if (!sequence || index < 0) {
    return {
      headerEnabled: true,
      headerComplete: false,
      contentReady: true,
      startHeader: () => {},
      completeHeader: () => {},
      completeContent: () => {},
      skipTo: () => {},
    };
  }

  return {
    headerEnabled:
      sequence.activeIndex === index || sequence.completedHeaders.has(sectionId),
    headerComplete: sequence.completedHeaders.has(sectionId),
    contentReady: sequence.completedHeaders.has(sectionId),
    startHeader,
    completeHeader,
    completeContent,
    skipTo: sequence.skipTo,
  };
}

export function SectionContent({
  sectionId,
  children,
}: {
  sectionId: string;
  children: ReactNode;
}) {
  const reduceMotion = useReducedMotion() ?? false;
  const { contentReady, completeContent } = useSectionSequence(sectionId);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={
        contentReady
          ? {
              opacity: [0, 0.55, 0.78, 1],
              x: [-4, 3, -1, 0],
              y: [3, -1, 0, 0],
            }
          : { opacity: 0 }
      }
      transition={
        contentReady
          ? {
              duration: reduceMotion ? 0 : 0.62,
              ease: [0.22, 1, 0.36, 1],
              times: [0, 0.18, 0.42, 1],
            }
          : { duration: 0 }
      }
      onAnimationComplete={() => {
        if (contentReady) completeContent();
      }}
      aria-hidden={!contentReady}
      inert={!contentReady ? true : undefined}
    >
      {children}
    </motion.div>
  );
}
