import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate } from 'react-router-dom'
import { Modal, Button, Input } from '../../components/ui'
import { useCreateGroup } from '../../hooks/useGroups'

const schema = z.object({
  name: z.string().min(2, 'Group name must be at least 2 characters'),
  description: z.string().optional(),
})

type FormData = z.infer<typeof schema>

interface CreateGroupModalProps {
  open: boolean
  onClose: () => void
}

export default function CreateGroupModal({ open, onClose }: CreateGroupModalProps) {
  const navigate = useNavigate()
  const createGroup = useCreateGroup()

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    const group = await createGroup.mutateAsync(data)
    reset()
    onClose()
    navigate(`/groups/${group.id}`)
  }

  const handleClose = () => {
    reset()
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Create Group"
      size="sm"
      footer={
        <>
          <Button variant="outline" onClick={handleClose}>Cancel</Button>
          <Button
            loading={createGroup.isPending}
            onClick={handleSubmit(onSubmit)}
          >
            Create
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Input
          label="Group name"
          placeholder="e.g. Roommates, Road Trip..."
          error={errors.name?.message}
          {...register('name')}
        />
        <Input
          label="Description (optional)"
          placeholder="What's this group for?"
          error={errors.description?.message}
          {...register('description')}
        />
      </div>
    </Modal>
  )
}
