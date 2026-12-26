import { AppError } from '@/lib/http';
import {
  boardMemberCreateSchema,
  boardMemberUpdateSchema,
  normalizeOptionalUrl,
} from '@/lib/validators/schemas';
import * as boardRepo from '@/repositories/board-members.repository';
import type { AmbalanType, BoardMember } from '@/types/database';

export async function getBoardMembersList(ambalanType?: AmbalanType): Promise<BoardMember[]> {
  return boardRepo.listBoardMembers(ambalanType);
}

export async function createBoardMemberItem(
  accessToken: string,
  rawInput: unknown
): Promise<BoardMember> {
  const parsed = boardMemberCreateSchema.parse(rawInput);

  return boardRepo.createBoardMember(accessToken, {
    name: parsed.name,
    position: parsed.position,
    ambalan_type: parsed.ambalan_type,
    photo_url: normalizeOptionalUrl(parsed.photo_url),
    sort_order: parsed.sort_order ?? 0,
  });
}

export async function updateBoardMemberItem(
  accessToken: string,
  id: string,
  rawInput: unknown
): Promise<BoardMember> {
  const parsed = boardMemberUpdateSchema.parse(rawInput);
  const existing = await boardRepo.getBoardMemberById(id);
  if (!existing) {
    throw new AppError('Data pengurus tidak ditemukan.', 404);
  }

  const updateData: boardRepo.UpdateBoardMemberRecord = {};
  if (parsed.name !== undefined) updateData.name = parsed.name;
  if (parsed.position !== undefined) updateData.position = parsed.position;
  if (parsed.ambalan_type !== undefined) updateData.ambalan_type = parsed.ambalan_type;
  if (parsed.photo_url !== undefined) updateData.photo_url = normalizeOptionalUrl(parsed.photo_url);
  if (parsed.sort_order !== undefined) updateData.sort_order = parsed.sort_order;

  const updated = await boardRepo.updateBoardMember(accessToken, id, updateData);
  if (!updated) {
    throw new AppError('Data pengurus tidak ditemukan.', 404);
  }

  return updated;
}

export async function removeBoardMemberItem(accessToken: string, id: string): Promise<void> {
  const deleted = await boardRepo.deleteBoardMember(accessToken, id);
  if (!deleted) {
    throw new AppError('Data pengurus tidak ditemukan.', 404);
  }
}
