'use client';

import RgbMatrixEditorPage from '@/app/[locale]/project/_components/rgb-matrix-editor-page';
import { RGB_MATRIX_TYPE_PARAM } from '@/app/[locale]/project/_components/rgb-matrix-mapping';
import SequenceEditorPage from '@/app/[locale]/project/_components/sequence-editor-page';
import { useParams, useSearchParams } from 'next/navigation';

const NewProjectFunctionPage = () => {
  const { publicId } = useParams<{ publicId: string }>();
  const type = useSearchParams().get('type');
  return type === RGB_MATRIX_TYPE_PARAM ? (
    <RgbMatrixEditorPage projectPublicId={publicId} />
  ) : (
    <SequenceEditorPage projectPublicId={publicId} />
  );
};

export default NewProjectFunctionPage;
