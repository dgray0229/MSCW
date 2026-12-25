import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { Text, TextInput } from 'react-native';
import { useAppStore } from '../store';
import { TaskEditorModal } from '../components/TaskEditorModal';
import TriagePage from '../app/triage';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

jest.mock('react-native', () => {
  const rn = jest.requireActual('react-native');
  const MockModal = ({ children, visible }: any) => {
    if (!visible) return null;
    return <rn.View>{children}</rn.View>;
  };
  MockModal.displayName = 'MockModal';
  rn.Modal = MockModal;
  return rn;
});

jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
  }),
}));

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(),
  notificationAsync: jest.fn(),
  selectionAsync: jest.fn(),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Heavy: 'heavy' },
  NotificationFeedbackType: { Success: 'success', Warning: 'warning', Error: 'error' },
}));

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaProvider: ({ children }: any) => children,
  SafeAreaView: ({ children }: any) => children,
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
}));

jest.mock('react-native-gesture-handler', () => {
  const React = require('react');
  const { View } = require('react-native');
  const mockGesture: any = {
    onUpdate: function () { return this; },
    onEnd: function () { return this; },
  };
  return {
    GestureDetector: ({ children }: any) => <View>{children}</View>,
    Gesture: { Pan: () => mockGesture },
  };
});

jest.mock('react-native-reanimated', () => {
  const React = require('react');
  const { View } = require('react-native');
  const mockTransition = {
    springify: () => mockTransition,
    damping: () => mockTransition,
    duration: () => mockTransition,
  };
  return {
    __esModule: true,
    default: {
      View: ({ children, style, ...props }: any) => <View {...props} style={style}>{children}</View>,
    },
    useSharedValue: (init: any) => ({ value: init }),
    useAnimatedStyle: (cb: any) => cb(),
    withSpring: (val: any) => val,
    withTiming: (val: any) => val,
    withRepeat: (val: any) => val,
    withSequence: (...vals: any[]) => vals[0],
    Easing: {
      inOut: (fn: any) => fn,
      ease: (x: number) => x,
    },
    runOnJS: (fn: any) => fn,
    FadeInRight: mockTransition,
    FadeOutLeft: mockTransition,
    LinearTransition: mockTransition,
  };
});

jest.mock('expo-glass-effect', () => ({
  GlassView: ({ children, style }: any) => {
    const { View } = require('react-native');
    return <View style={style}>{children}</View>;
  },
  isLiquidGlassAvailable: () => true,
}));

jest.mock('lucide-react-native', () => {
  const React = require('react');
  const { View } = require('react-native');
  const icon = (name: string) => {
    const Icon = (props: any) => <View {...props} testID={`icon-${name}`} />;
    Icon.displayName = name;
    return Icon;
  };
  return {
    X: icon('X'),
    Trash2: icon('Trash2'),
    CheckCircle2: icon('CheckCircle2'),
    Plus: icon('Plus'),
    CalendarDays: icon('CalendarDays'),
    Save: icon('Save'),
    Flame: icon('Flame'),
    PlusCircle: icon('PlusCircle'),
    CloudSnow: icon('CloudSnow'),
    Sparkles: icon('Sparkles'),
    ChevronLeft: icon('ChevronLeft'),
    ChevronRight: icon('ChevronRight'),
    ChevronUp: icon('ChevronUp'),
    ChevronDown: icon('ChevronDown'),
    RotateCcw: icon('RotateCcw'),
  };
});

describe('Undo Store, TaskEditorModal, and Accessible Tap-to-Triage Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    act(() => {
      useAppStore.setState({
        _hasHydrated: true,
        undoEntry: null,
        tasks: [
          {
            id: 'edit-1',
            title: 'Original Task',
            description: 'Initial notes',
            points: 3,
            priority: 'unsorted',
            status: 'backlog',
            completed: false,
            tags: ['Work'],
            subtasks: [],
            createdAt: '2026-12-25T00:00:00.000Z',
          },
        ],
        settings: {
          ...useAppStore.getState().settings,
          autoArchiveWontTasks: false,
          hapticsEnabled: false,
        },
      });
    });
  });

  it('pushes and restores undo snapshots cleanly', () => {
    useAppStore.getState().pushUndoSnapshot('Deleted "Original Task"');
    useAppStore.getState().deleteTask('edit-1');
    expect(useAppStore.getState().tasks).toHaveLength(0);
    expect(useAppStore.getState().undoEntry?.label).toBe('Deleted "Original Task"');

    useAppStore.getState().undoLastAction();
    expect(useAppStore.getState().tasks).toHaveLength(1);
    expect(useAppStore.getState().tasks[0].title).toBe('Original Task');
    expect(useAppStore.getState().undoEntry).toBeNull();
  });

  it('TaskEditorModal saves edits and supports delete with undo', () => {
    const onClose = jest.fn();
    let renderer: any;

    act(() => {
      renderer = TestRenderer.create(
        <TaskEditorModal visible={true} taskId="edit-1" onClose={onClose} />
      );
    });

    const titleInput = renderer.root.findByProps({ accessibilityLabel: 'Task title' });
    act(() => {
      titleInput.props.onChangeText('Updated Task Title');
    });

    const saveBtn = renderer.root.findByProps({ accessibilityLabel: 'Save task changes' });
    act(() => {
      saveBtn.props.onPress();
    });

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(useAppStore.getState().tasks[0].title).toBe('Updated Task Title');

    const deleteBtn = renderer.root.findByProps({ accessibilityLabel: 'Delete task' });
    act(() => {
      deleteBtn.props.onPress();
    });

    expect(useAppStore.getState().tasks).toHaveLength(0);
    expect(useAppStore.getState().undoEntry).not.toBeNull();

    act(() => {
      useAppStore.getState().undoLastAction();
    });
    expect(useAppStore.getState().tasks).toHaveLength(1);
    expect(useAppStore.getState().tasks[0].title).toBe('Updated Task Title');

    act(() => {
      renderer.unmount();
    });
  });

  it('TriagePage provides accessible tap-to-triage buttons and undo support', () => {
    let renderer: any;
    act(() => {
      renderer = TestRenderer.create(<TriagePage />);
    });

    const mustBtn = renderer.root.findByProps({
      accessibilityLabel: 'Triage Original Task as Must-Have',
    });
    expect(mustBtn).toBeTruthy();

    act(() => {
      mustBtn.props.onPress();
    });

    expect(useAppStore.getState().tasks[0].priority).toBe('must');
    expect(useAppStore.getState().tasks[0].status).toBe('sprint');
    expect(useAppStore.getState().undoEntry?.label).toContain('MUST');

    act(() => {
      useAppStore.getState().undoLastAction();
    });

    expect(useAppStore.getState().tasks[0].priority).toBe('unsorted');
    expect(useAppStore.getState().tasks[0].status).toBe('backlog');

    act(() => {
      renderer.unmount();
    });
  });
});
