'use client';

import type { ReactNode } from 'react';
import { useLocaleStore } from '@/lib/stores/localeStore';
import styles from './MarkdownTable.module.css';

// Keep semantic table markup and provide a keyboard-accessible scroll area.
// react-markdown retains the GFM cell contents and column alignment.
export default function MarkdownTable({ children }: { children?: ReactNode }) {
  const zh = useLocaleStore(state => state.locale).startsWith('zh');

  return (
    <div className={styles.scroll}
      role="region"
      aria-label={zh ? '可横向滚动的表格' : 'Scrollable table'}
      tabIndex={0}>
      <table className={styles.table}>{children}</table>
    </div>
  );
}
