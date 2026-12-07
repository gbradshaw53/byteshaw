import { FlowBlock } from './evaluator';

export const generateId = () => `node-${Math.random().toString(36).substr(2, 9)}`;

export const createDefaultBlock = (type: string): FlowBlock => {
  const newBlock: FlowBlock = { id: generateId(), type: type as FlowBlock['type'] };
  if (type === 'declare') {
    newBlock.varName = 'x';
    newBlock.varType = 'Integer';
    newBlock.isArray = false;
    newBlock.arraySize = '10';
  } else if (type === 'assign') {
    newBlock.varName = 'x';
    newBlock.expression = '0';
  } else if (type === 'input') {
    newBlock.varName = 'x';
    newBlock.prompt = 'Enter a value:';
  } else if (type === 'output') {
    newBlock.expression = '"Hello!"';
  } else if (type === 'if') {
    newBlock.condition = 'x > 10';
    newBlock.thenBlocks = [];
    newBlock.elseBlocks = [];
  } else if (type === 'while') {
    newBlock.condition = 'x < 5';
    newBlock.bodyBlocks = [];
  } else if (type === 'for') {
    newBlock.forVar = 'i';
    newBlock.forStart = '1';
    newBlock.forEnd = '10';
    newBlock.forStep = '1';
    newBlock.forDirection = 'Increasing';
    newBlock.bodyBlocks = [];
  } else if (type === 'call') {
    newBlock.subName = 'doubleValue';
    newBlock.arguments = 'x';
  }
  return newBlock;
};

export const insertBlockInList = (
  blocks: FlowBlock[],
  parentBlockId: string | undefined,
  branch: 'then' | 'else' | 'body' | undefined,
  insertIndex: number,
  type: string
): { success: boolean; list: FlowBlock[]; createdId: string } => {
  const newBlock = createDefaultBlock(type);
  if (!parentBlockId) {
    const updated = [...blocks];
    updated.splice(insertIndex, 0, newBlock);
    return { success: true, list: updated, createdId: newBlock.id };
  }

  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.id === parentBlockId) {
      const copy = [...blocks];
      if (b.type === 'if') {
        if (branch === 'then') {
          const list = [...(b.thenBlocks || [])];
          list.splice(insertIndex, 0, newBlock);
          copy[i] = { ...b, thenBlocks: list };
          return { success: true, list: copy, createdId: newBlock.id };
        } else if (branch === 'else') {
          const list = [...(b.elseBlocks || [])];
          list.splice(insertIndex, 0, newBlock);
          copy[i] = { ...b, elseBlocks: list };
          return { success: true, list: copy, createdId: newBlock.id };
        }
      } else if (b.type === 'while' || b.type === 'for') {
        if (branch === 'body') {
          const list = [...(b.bodyBlocks || [])];
          list.splice(insertIndex, 0, newBlock);
          copy[i] = { ...b, bodyBlocks: list };
          return { success: true, list: copy, createdId: newBlock.id };
        }
      }
    }

    if (b.type === 'if') {
      const trueIns = insertBlockInList(b.thenBlocks || [], parentBlockId, branch, insertIndex, type);
      if (trueIns.success) {
        const copy = [...blocks];
        copy[i] = { ...b, thenBlocks: trueIns.list };
        return { success: true, list: copy, createdId: trueIns.createdId };
      }
      const falseIns = insertBlockInList(b.elseBlocks || [], parentBlockId, branch, insertIndex, type);
      if (falseIns.success) {
        const copy = [...blocks];
        copy[i] = { ...b, elseBlocks: falseIns.list };
        return { success: true, list: copy, createdId: falseIns.createdId };
      }
    } else if (b.type === 'while' || b.type === 'for') {
      const bodyIns = insertBlockInList(b.bodyBlocks || [], parentBlockId, branch, insertIndex, type);
      if (bodyIns.success) {
        const copy = [...blocks];
        copy[i] = { ...b, bodyBlocks: bodyIns.list };
        return { success: true, list: copy, createdId: bodyIns.createdId };
      }
    }
  }
  return { success: false, list: blocks, createdId: newBlock.id };
};

export const deleteBlockFromList = (blocks: FlowBlock[], blockId: string): { success: boolean; list: FlowBlock[] } => {
  const idx = blocks.findIndex(b => b.id === blockId);
  if (idx !== -1) {
    const target = blocks[idx];
    if (target.type === 'start' || target.type === 'end') {
      return { success: false, list: blocks };
    }
    const copy = [...blocks];
    copy.splice(idx, 1);
    return { success: true, list: copy };
  }

  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    if (block.type === 'if') {
      const trueDel = deleteBlockFromList(block.thenBlocks || [], blockId);
      if (trueDel.success) {
        const copy = [...blocks];
        copy[i] = { ...block, thenBlocks: trueDel.list };
        return { success: true, list: copy };
      }
      const falseDel = deleteBlockFromList(block.elseBlocks || [], blockId);
      if (falseDel.success) {
        const copy = [...blocks];
        copy[i] = { ...block, elseBlocks: falseDel.list };
        return { success: true, list: copy };
      }
    } else if (block.type === 'while' || block.type === 'for') {
      const bodyDel = deleteBlockFromList(block.bodyBlocks || [], blockId);
      if (bodyDel.success) {
        const copy = [...blocks];
        copy[i] = { ...block, bodyBlocks: bodyDel.list };
        return { success: true, list: copy };
      }
    }
  }
  return { success: false, list: blocks };
};

export const updateBlockInList = (
  blocks: FlowBlock[],
  blockId: string,
  updates: Partial<FlowBlock>
): { success: boolean; list: FlowBlock[] } => {
  const idx = blocks.findIndex(b => b.id === blockId);
  if (idx !== -1) {
    const copy = [...blocks];
    copy[idx] = { ...copy[idx], ...updates } as FlowBlock;
    return { success: true, list: copy };
  }

  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    if (block.type === 'if') {
      const trueUpd = updateBlockInList(block.thenBlocks || [], blockId, updates);
      if (trueUpd.success) {
        const copy = [...blocks];
        copy[i] = { ...block, thenBlocks: trueUpd.list };
        return { success: true, list: copy };
      }
      const falseUpd = updateBlockInList(block.elseBlocks || [], blockId, updates);
      if (falseUpd.success) {
        const copy = [...blocks];
        copy[i] = { ...block, elseBlocks: falseUpd.list };
        return { success: true, list: copy };
      }
    } else if (block.type === 'while' || block.type === 'for') {
      const bodyUpd = updateBlockInList(block.bodyBlocks || [], blockId, updates);
      if (bodyUpd.success) {
        const copy = [...blocks];
        copy[i] = { ...block, bodyBlocks: bodyUpd.list };
        return { success: true, list: copy };
      }
    }
  }
  return { success: false, list: blocks };
};

export const findBlockInSub = (blocks: FlowBlock[], blockId: string): FlowBlock | null => {
  const b = blocks.find(x => x.id === blockId);
  if (b) return b;
  for (const block of blocks) {
    if (block.type === 'if') {
      const res = findBlockInSub(block.thenBlocks || [], blockId) || findBlockInSub(block.elseBlocks || [], blockId);
      if (res) return res;
    } else if (block.type === 'while' || block.type === 'for') {
      const res = findBlockInSub(block.bodyBlocks || [], blockId);
      if (res) return res;
    }
  }
  return null;
};
