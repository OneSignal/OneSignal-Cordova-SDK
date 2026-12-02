import type { FC } from 'react';
import { useMemo, useState } from 'react';

import ActionButton from '../ActionButton';
import ButtonGrid from '../ButtonGrid';
import { PairList } from '../ListWidgets';
import MultiPairInputModal from '../modals/MultiPairInputModal';
import MultiSelectRemoveModal from '../modals/MultiSelectRemoveModal';
import PairInputModal from '../modals/PairInputModal';
import SectionCard from '../SectionCard';

interface TagsSectionProps {
  tags: [string, string][];
  loading?: boolean;
  onAdd: (key: string, value: string) => void;
  onAddMultiple: (pairs: Record<string, string>) => void;
  onRemoveSelected: (keys: string[]) => void;
  onInfoTap?: () => void;
}

const TagsSection: FC<TagsSectionProps> = ({
  tags,
  loading = false,
  onAdd,
  onAddMultiple,
  onRemoveSelected,
  onInfoTap,
}) => {
  const [addOpen, setAddOpen] = useState(false);
  const [addMultipleOpen, setAddMultipleOpen] = useState(false);
  const [removeOpen, setRemoveOpen] = useState(false);

  const items = useMemo(() => tags.map(([key, value]) => ({ key, value })), [tags]);

  return (
    <SectionCard title="Tags" onInfoTap={onInfoTap} sectionKey="tags">
      <PairList
        items={items}
        emptyText="No tags added"
        loading={loading}
        onRemove={(key) => onRemoveSelected([key])}
        sectionKey="tags"
      />
      <ButtonGrid>
        <ActionButton type="button" onClick={() => setAddOpen(true)} data-testid="add_tag_button">
          Add Tag
        </ActionButton>
        <ActionButton
          variant="secondary"
          type="button"
          onClick={() => setAddMultipleOpen(true)}
          data-testid="add_multiple_tags_button"
        >
          Add Tags
        </ActionButton>
        {tags.length > 0 ? (
          <ActionButton
            variant="secondary"
            type="button"
            onClick={() => setRemoveOpen(true)}
            data-testid="remove_tags_button"
          >
            Remove Tags
          </ActionButton>
        ) : null}
      </ButtonGrid>
      <PairInputModal
        open={addOpen}
        title="Add Tag"
        keyPlaceholder="Key"
        valuePlaceholder="Value"
        confirmLabel="Add"
        keyTestID="tag_key_input"
        valueTestID="tag_value_input"
        onClose={() => setAddOpen(false)}
        onSubmit={(key, value) => {
          onAdd(key, value);
          setAddOpen(false);
        }}
      />
      <MultiPairInputModal
        open={addMultipleOpen}
        title="Add Multiple Tags"
        keyPlaceholder="Key"
        valuePlaceholder="Value"
        onClose={() => setAddMultipleOpen(false)}
        onSubmit={(pairs) => {
          onAddMultiple(pairs);
          setAddMultipleOpen(false);
        }}
      />
      <MultiSelectRemoveModal
        open={removeOpen}
        title="Remove Tags"
        items={tags}
        onClose={() => setRemoveOpen(false)}
        onSubmit={(keys) => {
          onRemoveSelected(keys);
          setRemoveOpen(false);
        }}
      />
    </SectionCard>
  );
};

export default TagsSection;
