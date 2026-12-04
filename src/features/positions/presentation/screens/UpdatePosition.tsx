import { CustomFilledButton, Spinner, Title, useNotification } from "@/features/shared/shared";
import { Form, positionsRepositoryProvider, type PositionForm } from "@/features/positions/positions";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";

export function UpdatePosition() {
  const params = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const notification = useNotification();
  const id = params.id!;

  const { data, isLoading } = useQuery({
    queryKey: ['getPositionById', id],
    queryFn: () => positionsRepositoryProvider.getPositionById(id)
  });

  const {
    handleSubmit,
    register,
    formState: { errors },
    reset
  } = useForm<PositionForm>();

  const { mutate, isPending } = useMutation({
    mutationFn: (payload: PositionForm) => positionsRepositoryProvider.updatePositionById(payload, id),
    onSuccess: (message) => {
      notification.success(message);
      queryClient.invalidateQueries({ queryKey: ['getPositions'] });
      queryClient.invalidateQueries({ queryKey: ['getPositionById', id] });
      navigate('/posiciones');
    },
    onError: (err) => {
      notification.error(err.message);
    }
  });

  useEffect(() => {
    if (data) {
      const { code, name } = data;
      reset({ code, name }, { keepDirtyValues: true });
    }
  }, [data, reset]);

  const onSubmit = (payload: PositionForm) => mutate(payload);

  if (isLoading) return <Spinner />
  if (data) return (
    <div className="space-y-5">
      <Title title="Actualización de posición" subtitle="Actualización de información relacionada a la posición" />

      <form className="form w-full mx-auto lg:w-2/3" noValidate onSubmit={handleSubmit(onSubmit)}>
        <Form register={register} errors={errors} />

        <CustomFilledButton label="Guardar Cambios" type="submit" fullWitdh={true} disabled={isPending} />
      </form>
    </div>
  )
}
