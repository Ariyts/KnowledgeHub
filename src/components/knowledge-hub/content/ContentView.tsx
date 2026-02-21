'use client';

import { motion } from 'framer-motion';
import { TableView } from './views/TableView';
import { GridView } from './views/GridView';
import { ListView } from './views/ListView';
import type { ViewType, ContentType } from '@/types/knowledge-hub';

interface ContentViewProps {
  viewType: ViewType;
  itemTypeType: ContentType;
}

export function ContentView({ viewType, itemTypeType }: ContentViewProps) {
  const renderView = () => {
    switch (viewType) {
      case 'table':
        return <TableView itemTypeType={itemTypeType} />;
      case 'list':
        return <ListView itemTypeType={itemTypeType} />;
      case 'grid':
      default:
        return <GridView itemTypeType={itemTypeType} />;
    }
  };

  return (
    <motion.div
      key={viewType}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      {renderView()}
    </motion.div>
  );
}
