import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  Modal,
  Pressable,
  TextInput,
  ScrollView,
  Share,
  Platform,
} from 'react-native';
import {
  X,
  Download,
  Upload,
  Copy,
  FileText,
  Check,
  AlertCircle,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useAppStore } from '../store';
import { useAccentTheme } from '../hooks/useAccentTheme';
import { useColorScheme } from '../hooks/use-color-scheme';
import {
  createBackupPayload,
  formatMarkdownBriefing,
  validateAndParseBackup,
} from '../lib/dataPortability';
import { copyTextToClipboard } from '../lib/clipboard';
import { BRAND } from '../constants/brand';

interface BackupRestoreModalProps {
  visible: boolean;
  onClose: () => void;
}

export function BackupRestoreModal({ visible, onClose }: BackupRestoreModalProps) {
  const tasks = useAppStore((state) => state.tasks);
  const settings = useAppStore((state) => state.settings);
  const focusSessions = useAppStore((state) => state.focusSessions);
  const distractions = useAppStore((state) => state.distractions);
  const importBackupData = useAppStore((state) => state.importBackupData);

  const theme = useAccentTheme();
  const isDark = useColorScheme() === 'dark';

  const [importText, setImportText] = useState('');
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const validation = useMemo(() => {
    if (!importText.trim()) return null;
    return validateAndParseBackup(importText);
  }, [importText]);

  if (!visible) return null;

  const getBackupJson = () =>
    JSON.stringify(
      createBackupPayload({
        tasks,
        settings,
        focusSessions: focusSessions || [],
        distractions: distractions || [],
      }),
      null,
      2
    );

  const triggerFeedback = (kind: 'success' | 'error', text: string) => {
    setFeedback({ kind, text });
    if (settings.hapticsEnabled) {
      Haptics.notificationAsync(
        kind === 'success'
          ? Haptics.NotificationFeedbackType.Success
          : Haptics.NotificationFeedbackType.Error
      );
    }
  };

  const handleDownloadOrShareJson = async () => {
    const json = getBackupJson();
    if (Platform.OS === 'web' && typeof document !== 'undefined' && typeof Blob !== 'undefined') {
      try {
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = `${BRAND.name.toLowerCase()}-backup-${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        URL.revokeObjectURL(url);
        triggerFeedback('success', 'Downloaded JSON backup file.');
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }

    try {
      await Share.share({
        message: json,
        title: `${BRAND.name} Full Backup (JSON)`,
      });
      triggerFeedback('success', 'Opened backup share sheet.');
    } catch {
      triggerFeedback('error', 'Could not share backup. Try Copy JSON instead.');
    }
  };

  const handleCopyJson = async () => {
    const ok = await copyTextToClipboard(getBackupJson());
    triggerFeedback(ok ? 'success' : 'error', ok ? 'Copied full JSON backup to clipboard.' : 'Could not copy backup.');
  };

  const handleExportMarkdown = async (mode: 'copy' | 'share') => {
    const md = formatMarkdownBriefing(tasks, settings);
    if (mode === 'copy') {
      const ok = await copyTextToClipboard(md);
      triggerFeedback(ok ? 'success' : 'error', ok ? 'Copied Markdown briefing to clipboard.' : 'Could not copy briefing.');
      return;
    }

    try {
      await Share.share({
        message: md,
        title: `${BRAND.name} Daily Briefing`,
      });
      triggerFeedback('success', 'Opened Markdown briefing share sheet.');
    } catch {
      triggerFeedback('error', 'Could not share Markdown briefing.');
    }
  };

  const handleImport = (mode: 'merge' | 'replace') => {
    if (!validation || !validation.ok) {
      triggerFeedback('error', validation?.error || 'Paste a valid backup JSON first.');
      return;
    }
    importBackupData(validation.data, mode);
    setImportText('');
    triggerFeedback(
      'success',
      `${mode === 'replace' ? 'Replaced workspace with' : 'Merged'} ${validation.summary.taskCount} tasks.`
    );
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
        <View className="bg-background rounded-t-[32px] border-t border-outline-variant/40 px-5 pt-5 pb-8 max-h-[90%] shadow-2xl">
          <View className="flex-row items-center justify-between mb-4">
            <View>
              <Text className="text-xl font-black text-on-surface tracking-tight">
                Backup & Data Portability
              </Text>
              <Text className="text-xs text-on-surface-variant mt-0.5">
                Export clean JSON backups, Markdown briefings, or restore data safely.
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close backup modal"
              onPress={onClose}
              className="w-9 h-9 rounded-full bg-surface-container-high border border-outline-variant/50 items-center justify-center active:opacity-70"
            >
              <X size={18} color={iconColor} />
            </Pressable>
          </View>

          {feedback ? (
            <View
              className={`mb-4 rounded-2xl px-4 py-3 border flex-row items-center gap-2 ${
                feedback.kind === 'success'
                  ? 'bg-emerald-500/10 border-emerald-500/30'
                  : 'bg-red-500/10 border-red-500/30'
              }`}
            >
              {feedback.kind === 'success' ? (
                <Check size={16} color="#10b981" />
              ) : (
                <AlertCircle size={16} color="#ef4444" />
              )}
              <Text
                className={`flex-1 text-xs font-bold ${
                  feedback.kind === 'success' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'
                }`}
              >
                {feedback.text}
              </Text>
            </View>
          ) : null}

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 16, paddingBottom: 16 }}>
            {/* Full JSON Export */}
            <View className="bg-surface-container-low rounded-2xl p-4 border border-outline-variant/40 gap-3">
              <View className="flex-row items-center gap-2">
                <Download size={16} color={theme.primary} />
                <Text className="text-xs font-black uppercase tracking-wider text-on-surface">
                  Export Full Backup (JSON)
                </Text>
              </View>
              <Text className="text-xs text-on-surface-variant leading-relaxed">
                Includes {tasks.length} tasks, sprint history, and focus sessions. Sensitive credentials and device-local locks are automatically excluded.
              </Text>
              <View className="flex-row gap-2.5">
                <Pressable
                  accessibilityRole="button"
                  onPress={handleDownloadOrShareJson}
                  className="flex-1 py-3 rounded-xl flex-row items-center justify-center gap-1.5 active:opacity-85"
                  style={{ backgroundColor: theme.primary }}
                >
                  <Download size={14} color={theme.onPrimary} />
                  <Text className="text-xs font-black uppercase tracking-wider" style={{ color: theme.onPrimary }}>
                    {Platform.OS === 'web' ? 'Download JSON' : 'Share JSON'}
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={handleCopyJson}
                  className="px-4 py-3 rounded-xl border border-outline-variant bg-surface-container-high flex-row items-center justify-center gap-1.5 active:opacity-80"
                >
                  <Copy size={14} color={iconColor} />
                  <Text className="text-xs font-bold text-on-surface">Copy JSON</Text>
                </Pressable>
              </View>
            </View>

            {/* Markdown Briefing Export */}
            <View className="bg-surface-container-low rounded-2xl p-4 border border-outline-variant/40 gap-3">
              <View className="flex-row items-center gap-2">
                <FileText size={16} color={theme.secondary} />
                <Text className="text-xs font-black uppercase tracking-wider text-on-surface">
                  Markdown Daily Briefing
                </Text>
              </View>
              <Text className="text-xs text-on-surface-variant leading-relaxed">
                Generates a MoSCoW checklist of your Today board and active Sprint Backlog ready for Notion, Obsidian, or Slack.
              </Text>
              <View className="flex-row gap-2.5">
                <Pressable
                  accessibilityRole="button"
                  onPress={() => handleExportMarkdown('copy')}
                  className="flex-1 py-3 rounded-xl border border-outline-variant bg-surface-container-high flex-row items-center justify-center gap-1.5 active:opacity-80"
                >
                  <Copy size={14} color={iconColor} />
                  <Text className="text-xs font-bold text-on-surface">Copy Markdown</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => handleExportMarkdown('share')}
                  className="flex-1 py-3 rounded-xl border border-outline-variant bg-surface-container-high flex-row items-center justify-center gap-1.5 active:opacity-80"
                >
                  <FileText size={14} color={iconColor} />
                  <Text className="text-xs font-bold text-on-surface">Share Briefing</Text>
                </Pressable>
              </View>
            </View>

            {/* Restore / Import Backup */}
            <View className="bg-surface-container-low rounded-2xl p-4 border border-outline-variant/40 gap-3">
              <View className="flex-row items-center gap-2">
                <Upload size={16} color={theme.tertiary} />
                <Text className="text-xs font-black uppercase tracking-wider text-on-surface">
                  Import / Restore Backup
                </Text>
              </View>
              <TextInput
                accessibilityLabel="Backup JSON input"
                value={importText}
                onChangeText={(val) => {
                  setImportText(val);
                  if (feedback) setFeedback(null);
                }}
                placeholder='Paste exported JSON backup (or tasks array)...'
                placeholderTextColor={isDark ? '#94A3B8' : '#64748B'}
                multiline
                numberOfLines={5}
                textAlignVertical="top"
                autoCapitalize="none"
                autoCorrect={false}
                className="bg-surface-container-high border border-outline-variant rounded-xl px-3.5 py-3 text-xs font-mono text-on-surface min-h-[110px]"
              />

              {validation ? (
                validation.ok ? (
                  <View className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-3 py-2">
                    <Text className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      Valid backup: {validation.summary.taskCount} tasks, {validation.summary.sprintCount} sprints, {validation.summary.sessionCount} focus sessions
                      {validation.summary.skippedTasks > 0 ? ` (${validation.summary.skippedTasks} skipped)` : ''}.
                    </Text>
                  </View>
                ) : (
                  <View className="rounded-xl bg-red-500/10 border border-red-500/30 px-3 py-2">
                    <Text className="text-xs font-bold text-red-500">{validation.error}</Text>
                  </View>
                )
              ) : null}

              <View className="flex-row gap-2.5">
                <Pressable
                  accessibilityRole="button"
                  disabled={!validation?.ok}
                  onPress={() => handleImport('merge')}
                  className="flex-1 py-3 rounded-xl border items-center justify-center active:opacity-80"
                  style={{
                    borderColor: validation?.ok ? theme.primary : isDark ? '#34383c' : '#d8d0c5',
                    opacity: validation?.ok ? 1 : 0.45,
                  }}
                >
                  <Text
                    className="text-xs font-black uppercase tracking-wider"
                    style={{ color: validation?.ok ? theme.primary : isDark ? '#94a3b8' : '#64748b' }}
                  >
                    Merge
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  disabled={!validation?.ok}
                  onPress={() => handleImport('replace')}
                  className="flex-1 py-3 rounded-xl items-center justify-center active:opacity-85"
                  style={{
                    backgroundColor: validation?.ok ? theme.primary : isDark ? '#34383c' : '#cbd5e1',
                    opacity: validation?.ok ? 1 : 0.45,
                  }}
                >
                  <Text
                    className="text-xs font-black uppercase tracking-wider"
                    style={{ color: validation?.ok ? theme.onPrimary : isDark ? '#94a3b8' : '#475569' }}
                  >
                    Replace All
                  </Text>
                </Pressable>
              </View>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
