'use client';

import RgbMatrixEditorPage from '@/app/[locale]/project/_components/rgb-matrix-editor-page';
import SequenceEditorPage from '@/app/[locale]/project/_components/sequence-editor-page';
import { Loading } from '@/components/loading';
import { GetProjectDocument, ProjectFunctionType } from '@/shared/types/graphql/graphql';
import { useQuery } from '@apollo/client/react';
import { useParams } from 'next/navigation';

const EditProjectFunctionPage = () => {
  const { publicId, functionPublicId } = useParams<{ publicId: string; functionPublicId: string }>();
  const { data, loading } = useQuery(GetProjectDocument, { variables: { publicId } });
  if (loading && !data) {
    return <Loading />;
  }
  const type = data?.project?.projectFunctions.find(fn => fn.publicId === functionPublicId)?.type;
  return type === ProjectFunctionType.RgbMatrix ? (
    <RgbMatrixEditorPage projectPublicId={publicId} functionPublicId={functionPublicId} />
  ) : (
    <SequenceEditorPage projectPublicId={publicId} functionPublicId={functionPublicId} />
  );
};

export default EditProjectFunctionPage;
