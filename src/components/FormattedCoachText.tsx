import React from 'react';
import { View, Text } from 'react-native';
import { useAccentTheme } from '../hooks/useAccentTheme';

interface FormattedCoachTextProps {
  markdown: string;
}

function renderInlineSpans(text: string, keyPrefix: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <Text key={`${keyPrefix}-b-${idx}`} className="font-black text-on-surface">
          {token.slice(2, -2)}
        </Text>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push(
        <Text key={`${keyPrefix}-i-${idx}`} className="italic">
          {token.slice(1, -1)}
        </Text>
      );
    }

    lastIndex = pattern.lastIndex;
    idx += 1;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

/**
 * Lightweight, safe React Native renderer for Daily Coach markdown output.
 * Supports ### headings, * / - bullets, **bold**, and *italic* without raw syntax leakage.
 */
export function FormattedCoachText({ markdown }: FormattedCoachTextProps) {
  const theme = useAccentTheme();
  const lines = markdown.split(/\r?\n/);

  return (
    <View className="gap-2">
      {lines.map((rawLine, index) => {
        const line = rawLine.trim();
        if (!line) {
          return <View key={`sp-${index}`} className="h-1" />;
        }

        if (line.startsWith('### ')) {
          return (
            <Text
              key={`h-${index}`}
              className="text-base font-black text-on-surface tracking-tight"
            >
              {renderInlineSpans(line.slice(4), `h-${index}`)}
            </Text>
          );
        }

        if (line.startsWith('* ') || line.startsWith('- ')) {
          return (
            <View key={`li-${index}`} className="flex-row items-start gap-2 pl-1">
              <View
                className="w-1.5 h-1.5 rounded-full mt-2"
                style={{ backgroundColor: theme.primary }}
              />
              <Text className="flex-1 text-sm text-on-surface leading-relaxed font-medium">
                {renderInlineSpans(line.slice(2), `li-${index}`)}
              </Text>
            </View>
          );
        }

        return (
          <Text
            key={`p-${index}`}
            className="text-sm text-on-surface leading-relaxed font-medium"
          >
            {renderInlineSpans(line, `p-${index}`)}
          </Text>
        );
      })}
    </View>
  );
}
