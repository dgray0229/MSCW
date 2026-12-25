import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Modal,
  Pressable,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {
  X,
  Trash2,
  CheckCircle2,
  Plus,
  CalendarDays,
  Save,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useAppStore } from '../store';
import { Priority, Task } from '../types';
import { useAccentTheme } from '../hooks/useAccentTheme';
import { useColorScheme } from '../hooks/use-color-scheme';
import { getLocalDateKey } from '../lib/dailyRollover';

interface TaskEditorModalProps {
  visible: boolean;
  taskId: string | null;
  onClose: () => void;
}

const PRIORITY_OPTIONS: { key: Priority; label: string }[] = [
  { key: 'must', label: 'Must' },
  { key: 'should', label: 'Should' },
  { key: 'could', label: 'Could' },
  { key: 'wont', label: "Won't" },
  { key: 'unsorted', label: 'Unsorted' },
];

const STATUS_OPTIONS: { key: Task['status']; label: string }[] = [
  { key: 'today', label: 'Today' },
  { key: 'sprint', label: 'Sprint' },
  { key: 'backlog', label: 'Backlog' },
  { key: 'archive', label: 'Archive' },
];

const POINT_OPTIONS: (number | null)[] = [1, 2, 3, 5, 8, null];

const TYPE_OPTIONS: NonNullable<Task['type']>[] = [
  'Feature',
  'Bug',
  'Tech Debt',
  'Design',
  'Security',
  'Hotfix',
];

const PHASE_OPTIONS: { key: Task['phase']; label: string }[] = [
  { key: 'morning', label: 'AM' },
  { key: 'afternoon', label: 'PM' },
  { key: 'evening', label: 'EVE' },
  { key: undefined, label: 'Untimed' },
];

const QUICK_TAGS = ['Work', 'Life', 'Refactor', 'Design', 'Urgent'];

function addDaysKey(daysFromToday: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  return getLocalDateKey(date);
}

export function TaskEditorModal({ visible, taskId, onClose }: TaskEditorModalProps) {
  const task = useAppStore((state) =>
    taskId ? state.tasks.find((t) => t.id === taskId) : undefined
  );
  const updateTask = useAppStore((state) => state.updateTask);
  const deleteTask = useAppStore((state) => state.deleteTask);
  const pushUndoSnapshot = useAppStore((state) => state.pushUndoSnapshot);
  const hapticsEnabled = useAppStore((state) => state.settings.hapticsEnabled);

  const theme = useAccentTheme();
  const isDark = useColorScheme() === 'dark';

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('unsorted');
  const [points, setPoints] = useState<number | null>(null);
  const [type, setType] = useState<Task['type']>('Feature');
  const [status, setStatus] = useState<Task['status']>('backlog');
  const [phase, setPhase] = useState<Task['phase']>(undefined);
  const [scheduledDate, setScheduledDate] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [subtasks, setSubtasks] = useState<{ id: string; title: string; completed: boolean }[]>([]);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!visible || !task) return;
    setTitle(task.title);
    setDescription(task.description || '');
    setPriority(task.priority);
    setPoints(task.points);
    setType(task.type || 'Feature');
    setStatus(task.status);
    setPhase(task.phase);
    setScheduledDate(task.scheduledDate || '');
    setTagsInput((task.tags || []).join(', '));
    setSubtasks(task.subtasks ? task.subtasks.map((s) => ({ ...s })) : []);
    setNewSubtaskTitle('');
    setErrorMsg(null);
  }, [visible, taskId, task?.id]);

  if (!visible || !task) return null;

  const parsedTags = tagsInput
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

  const toggleQuickTag = (tag: string) => {
    const exists = parsedTags.some((t) => t.toLowerCase() === tag.toLowerCase());
    const next = exists
      ? parsedTags.filter((t) => t.toLowerCase() !== tag.toLowerCase())
      : [...parsedTags, tag];
    setTagsInput(next.join(', '));
  };

  const handleAddSubtask = () => {
    const trimmed = newSubtaskTitle.trim();
    if (!trimmed) return;
    setSubtasks((prev) => [
      ...prev,
      { id: `${Date.now()}-${prev.length}`, title: trimmed, completed: false },
    ]);
    setNewSubtaskTitle('');
  };

  const handleToggleSubtask = (id: string) => {
    setSubtasks((prev) =>
      prev.map((s) => (s.id === id ? { ...s, completed: !s.completed } : s))
    );
  };

  const handleDeleteSubtask = (id: string) => {
    setSubtasks((prev) => prev.filter((s) => s.id !== id));
  };

  const handleSave = () => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setErrorMsg('Task title is required.');
      return;
    }

    const trimmedDate = scheduledDate.trim();
    if (trimmedDate && !/^\d{4}-\d{2}-\d{2}$/.test(trimmedDate)) {
      setErrorMsg('Scheduled date must use YYYY-MM-DD format.');
      return;
    }

    if (hapticsEnabled) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }

    updateTask(task.id, {
      title: trimmedTitle,
      description: description.trim() || undefined,
      priority,
      points,
      type,
      status,
      phase,
      scheduledDate: trimmedDate || undefined,
      tags: parsedTags,
      subtasks,
    });

    onClose();
  };

  const handleDelete = () => {
    if (hapticsEnabled) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }
    pushUndoSnapshot(`Deleted "${task.title}"`);
    deleteTask(task.id);
    onClose();
  };

  const iconColor = isDark ? '#e2e8f0' : '#1e293b';

  return (
    <Modal
      transparent
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/60 justify-end">
        <Pressable className="flex-1" onPress={onClose} />
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          className="w-full max-h-[90%]"
        >
          <View className="bg-background rounded-t-[32px] border-t border-outline-variant/40 px-5 pt-5 pb-8 shadow-2xl">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-xl font-black text-on-surface tracking-tight">
                Edit Task
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close task editor"
                onPress={onClose}
                className="w-9 h-9 rounded-full bg-surface-container-high border border-outline-variant/50 items-center justify-center active:opacity-70"
              >
                <X size={18} color={iconColor} />
              </Pressable>
            </View>

            {errorMsg ? (
              <View className="mb-3 rounded-2xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5">
                <Text className="text-xs font-bold text-red-500">{errorMsg}</Text>
              </View>
            ) : null}

            <ScrollView
              showsVerticalScrollIndicator={false}
              className="max-h-[520px]"
              contentContainerStyle={{ gap: 16, paddingBottom: 16 }}
              keyboardShouldPersistTaps="handled"
            >
              {/* Title */}
              <View>
                <Text className="text-xs font-black uppercase tracking-wider text-on-surface-variant mb-1.5">
                  Title
                </Text>
                <TextInput
                  accessibilityLabel="Task title"
                  value={title}
                  onChangeText={(val) => {
                    setTitle(val);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder="Task title"
                  placeholderTextColor={isDark ? '#94A3B8' : '#64748B'}
                  className="bg-surface-container-high border border-outline-variant rounded-2xl px-4 py-3 text-sm font-bold text-on-surface"
                />
              </View>

              {/* Description */}
              <View>
                <Text className="text-xs font-black uppercase tracking-wider text-on-surface-variant mb-1.5">
                  Description
                </Text>
                <TextInput
                  accessibilityLabel="Task description"
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Optional details or constraints"
                  placeholderTextColor={isDark ? '#94A3B8' : '#64748B'}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                  className="bg-surface-container-high border border-outline-variant rounded-2xl px-4 py-3 text-xs font-medium text-on-surface min-h-[72px]"
                />
              </View>

              {/* Priority */}
              <View>
                <Text className="text-xs font-black uppercase tracking-wider text-on-surface-variant mb-1.5">
                  Priority
                </Text>
                <View className="flex-row flex-wrap gap-2">
                  {PRIORITY_OPTIONS.map((opt) => {
                    const selected = priority === opt.key;
                    return (
                      <Pressable
                        key={opt.key}
                        onPress={() => setPriority(opt.key)}
                        className="px-3.5 py-2 rounded-xl border active:opacity-80"
                        style={
                          selected
                            ? { backgroundColor: `${theme.primary}1a`, borderColor: theme.primary }
                            : { borderColor: isDark ? '#34383c' : '#d8d0c5' }
                        }
                      >
                        <Text
                          className="text-xs font-black uppercase tracking-wider"
                          style={{ color: selected ? theme.primary : isDark ? '#cbd5e1' : '#475569' }}
                        >
                          {opt.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Points */}
              <View>
                <Text className="text-xs font-black uppercase tracking-wider text-on-surface-variant mb-1.5">
                  Effort Points
                </Text>
                <View className="flex-row flex-wrap gap-2">
                  {POINT_OPTIONS.map((opt) => {
                    const selected = points === opt;
                    return (
                      <Pressable
                        key={opt === null ? 'tbd' : String(opt)}
                        onPress={() => setPoints(opt)}
                        className="px-3.5 py-2 rounded-xl border active:opacity-80"
                        style={
                          selected
                            ? { backgroundColor: `${theme.primary}1a`, borderColor: theme.primary }
                            : { borderColor: isDark ? '#34383c' : '#d8d0c5' }
                        }
                      >
                        <Text
                          className="text-xs font-black"
                          style={{ color: selected ? theme.primary : isDark ? '#cbd5e1' : '#475569' }}
                        >
                          {opt === null ? 'TBD' : `${opt} pt`}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Status */}
              <View>
                <Text className="text-xs font-black uppercase tracking-wider text-on-surface-variant mb-1.5">
                  Board Status
                </Text>
                <View className="flex-row flex-wrap gap-2">
                  {STATUS_OPTIONS.map((opt) => {
                    const selected = status === opt.key;
                    return (
                      <Pressable
                        key={opt.key}
                        onPress={() => setStatus(opt.key)}
                        className="px-3.5 py-2 rounded-xl border active:opacity-80"
                        style={
                          selected
                            ? { backgroundColor: `${theme.primary}1a`, borderColor: theme.primary }
                            : { borderColor: isDark ? '#34383c' : '#d8d0c5' }
                        }
                      >
                        <Text
                          className="text-xs font-black uppercase tracking-wider"
                          style={{ color: selected ? theme.primary : isDark ? '#cbd5e1' : '#475569' }}
                        >
                          {opt.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Category Type */}
              <View>
                <Text className="text-xs font-black uppercase tracking-wider text-on-surface-variant mb-1.5">
                  Category
                </Text>
                <View className="flex-row flex-wrap gap-2">
                  {TYPE_OPTIONS.map((opt) => {
                    const selected = type === opt;
                    return (
                      <Pressable
                        key={opt}
                        onPress={() => setType(opt)}
                        className="px-3 py-1.5 rounded-full border active:opacity-80"
                        style={
                          selected
                            ? { backgroundColor: `${theme.secondary}1a`, borderColor: theme.secondary }
                            : { borderColor: isDark ? '#34383c' : '#d8d0c5' }
                        }
                      >
                        <Text
                          className="text-xs font-bold"
                          style={{ color: selected ? theme.secondary : isDark ? '#cbd5e1' : '#475569' }}
                        >
                          {opt}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Time Phase */}
              <View>
                <Text className="text-xs font-black uppercase tracking-wider text-on-surface-variant mb-1.5">
                  Time Phase
                </Text>
                <View className="flex-row flex-wrap gap-2">
                  {PHASE_OPTIONS.map((opt) => {
                    const selected = phase === opt.key;
                    return (
                      <Pressable
                        key={opt.label}
                        onPress={() => setPhase(opt.key)}
                        className="px-3.5 py-2 rounded-xl border active:opacity-80"
                        style={
                          selected
                            ? { backgroundColor: `${theme.tertiary}1a`, borderColor: theme.tertiary }
                            : { borderColor: isDark ? '#34383c' : '#d8d0c5' }
                        }
                      >
                        <Text
                          className="text-xs font-black uppercase"
                          style={{ color: selected ? theme.tertiary : isDark ? '#cbd5e1' : '#475569' }}
                        >
                          {opt.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Scheduled Date */}
              <View>
                <View className="flex-row items-center gap-1.5 mb-1.5">
                  <CalendarDays size={13} color={theme.primary} />
                  <Text className="text-xs font-black uppercase tracking-wider text-on-surface-variant">
                    Scheduled Date
                  </Text>
                </View>
                <View className="flex-row flex-wrap gap-2 mb-2">
                  {[
                    { label: 'Today', value: addDaysKey(0) },
                    { label: 'Tomorrow', value: addDaysKey(1) },
                    { label: '+3 Days', value: addDaysKey(3) },
                    { label: 'Clear', value: '' },
                  ].map((chip) => (
                    <Pressable
                      key={chip.label}
                      onPress={() => {
                        setScheduledDate(chip.value);
                        if (errorMsg) setErrorMsg(null);
                      }}
                      className="px-3 py-1.5 rounded-full border border-outline-variant bg-surface-container active:opacity-80"
                    >
                      <Text className="text-xs font-bold text-on-surface">{chip.label}</Text>
                    </Pressable>
                  ))}
                </View>
                <TextInput
                  accessibilityLabel="Scheduled date YYYY-MM-DD"
                  value={scheduledDate}
                  onChangeText={(val) => {
                    setScheduledDate(val);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={isDark ? '#94A3B8' : '#64748B'}
                  autoCapitalize="none"
                  className="bg-surface-container-high border border-outline-variant rounded-2xl px-4 py-2.5 text-xs font-semibold text-on-surface"
                />
              </View>

              {/* Tags */}
              <View>
                <Text className="text-xs font-black uppercase tracking-wider text-on-surface-variant mb-1.5">
                  Tags
                </Text>
                <View className="flex-row flex-wrap gap-1.5 mb-2">
                  {QUICK_TAGS.map((tag) => {
                    const selected = parsedTags.some((t) => t.toLowerCase() === tag.toLowerCase());
                    return (
                      <Pressable
                        key={tag}
                        onPress={() => toggleQuickTag(tag)}
                        className="px-3 py-1 rounded-full border active:opacity-80"
                        style={
                          selected
                            ? { backgroundColor: `${theme.primary}1a`, borderColor: theme.primary }
                            : { borderColor: isDark ? '#34383c' : '#d8d0c5' }
                        }
                      >
                        <Text
                          className="text-xs font-bold"
                          style={{ color: selected ? theme.primary : isDark ? '#cbd5e1' : '#475569' }}
                        >
                          #{tag}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
                <TextInput
                  accessibilityLabel="Custom tags"
                  value={tagsInput}
                  onChangeText={setTagsInput}
                  placeholder="Comma-separated tags (e.g. Work, Urgent)"
                  placeholderTextColor={isDark ? '#94A3B8' : '#64748B'}
                  className="bg-surface-container-high border border-outline-variant rounded-2xl px-4 py-2.5 text-xs font-semibold text-on-surface"
                />
              </View>

              {/* Subtasks */}
              <View>
                <Text className="text-xs font-black uppercase tracking-wider text-on-surface-variant mb-1.5">
                  Subtasks ({subtasks.filter((s) => s.completed).length}/{subtasks.length})
                </Text>
                <View className="gap-2">
                  {subtasks.map((sub) => (
                    <View
                      key={sub.id}
                      className="flex-row items-center gap-2 bg-surface-container-high px-3 py-2 rounded-xl border border-outline-variant/40"
                    >
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Toggle subtask ${sub.title}`}
                        onPress={() => handleToggleSubtask(sub.id)}
                        className="w-5 h-5 rounded border items-center justify-center"
                        style={
                          sub.completed
                            ? { backgroundColor: theme.primary, borderColor: theme.primary }
                            : { borderColor: isDark ? '#64748b' : '#94a3b8' }
                        }
                      >
                        {sub.completed ? <CheckCircle2 size={12} color={theme.onPrimary} /> : null}
                      </Pressable>
                      <Text
                        className={`flex-1 text-xs font-medium ${
                          sub.completed ? 'line-through text-on-surface-variant' : 'text-on-surface'
                        }`}
                      >
                        {sub.title}
                      </Text>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Remove subtask ${sub.title}`}
                        onPress={() => handleDeleteSubtask(sub.id)}
                        className="p-1 active:opacity-70"
                      >
                        <X size={14} color={isDark ? '#94a3b8' : '#64748b'} />
                      </Pressable>
                    </View>
                  ))}

                  <View className="flex-row items-center gap-2">
                    <TextInput
                      accessibilityLabel="New subtask title"
                      value={newSubtaskTitle}
                      onChangeText={setNewSubtaskTitle}
                      placeholder="Add a subtask..."
                      placeholderTextColor={isDark ? '#94A3B8' : '#64748B'}
                      onSubmitEditing={handleAddSubtask}
                      className="flex-1 bg-surface-container-high border border-outline-variant rounded-xl px-3 py-2 text-xs text-on-surface"
                    />
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Add subtask"
                      onPress={handleAddSubtask}
                      className="w-9 h-9 rounded-xl items-center justify-center active:opacity-80"
                      style={{ backgroundColor: `${theme.primary}1a` }}
                    >
                      <Plus size={16} color={theme.primary} />
                    </Pressable>
                  </View>
                </View>
              </View>
            </ScrollView>

            {/* Footer Actions */}
            <View className="flex-row gap-3 pt-4 border-t border-outline-variant/30 mt-2">
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Delete task"
                onPress={handleDelete}
                className="px-4 py-3.5 rounded-2xl border border-red-500/30 bg-red-500/10 flex-row items-center justify-center gap-1.5 active:opacity-80"
              >
                <Trash2 size={16} color="#ef4444" />
                <Text className="text-xs font-black uppercase tracking-wider text-red-500">
                  Delete
                </Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Save task changes"
                onPress={handleSave}
                className="flex-1 py-3.5 rounded-2xl flex-row items-center justify-center gap-2 active:opacity-90 shadow-sm"
                style={{ backgroundColor: theme.primary }}
              >
                <Save size={16} color={theme.onPrimary} />
                <Text
                  className="text-xs font-black uppercase tracking-wider"
                  style={{ color: theme.onPrimary }}
                >
                  Save Changes
                </Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}
