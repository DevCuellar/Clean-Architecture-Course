// Hooks de React Query para adjuntos. En el detalle se usa para mostrar el recibo asociado a un producto.

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useUseCases } from '@/shared/presentation/composition/container-context';
import { queryKeys } from '@/shared/presentation/query/keys';
import type { AttachmentOwner, CreateAttachmentData } from '@/attachments/domain/entities/attachment.entity';

export function useAttachments(ownerType: AttachmentOwner, ownerId: string | undefined) {
  const { attachments } = useUseCases();
  return useQuery({
    queryKey: queryKeys.attachments(ownerType, ownerId ?? ''),
    queryFn: () => attachments.listByOwner.execute(ownerType, ownerId as string),
    enabled: !!ownerId,
  });
}

export function useCreateAttachment() {
  const { attachments } = useUseCases();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateAttachmentData) => attachments.create.execute(input),
    onSuccess: (attachment) => {
      qc.invalidateQueries({ queryKey: queryKeys.attachments(attachment.ownerType, attachment.ownerId) });
    },
  });
}
