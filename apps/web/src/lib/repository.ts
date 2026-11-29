import {
  SupabaseSnapshotRepository,
  type SnapshotRepository,
} from '@asset-management/shared';
import { getSupabase } from './supabase';

let repository: SnapshotRepository | null = null;

/** The only place that chooses the implementation. Swap it here for V2.5. */
export function getSnapshotRepository(): SnapshotRepository {
  repository ??= new SupabaseSnapshotRepository(getSupabase(), () =>
    crypto.randomUUID()
  );
  return repository;
}
