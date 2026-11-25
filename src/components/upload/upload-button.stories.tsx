import type { Meta } from '@storybook/tanstack-react';
import { UploadIcon } from 'lucide-react';

import { toast } from '@/components/ui/toast';
import { UploadButton } from '@/components/upload/upload-button';

export default {
  title: 'Upload/UploadButton',
} satisfies Meta<typeof UploadButton>;

export const Default = () => {
  return (
    <UploadButton
      uploadRoute="bookCover"
      inputProps={{
        accept: 'image/png,image/jpeg,image/gif',
      }}
      onSuccess={(file) => console.log('uploaded file', file)}
      onError={() => toast.error('Cannot upload in storybook')}
    />
  );
};

export const WithChildren = () => {
  return (
    <div className="flex space-x-2">
      <UploadButton
        uploadRoute="bookCover"
        onSuccess={(file) => console.log('uploaded file', file)}
        onError={() => toast.error('Cannot upload in storybook')}
      >
        <UploadIcon />
        Upload a new file
      </UploadButton>

      <UploadButton
        uploadRoute="bookCover"
        onSuccess={(file) => console.log('uploaded file', file)}
        onError={() => toast.error('Cannot upload in storybook')}
      >
        Upload a new file
        <UploadIcon />
      </UploadButton>

      <UploadButton
        uploadRoute="bookCover"
        onSuccess={(file) => console.log('uploaded file', file)}
        onError={() => toast.error('Cannot upload in storybook')}
      >
        Upload a new file
      </UploadButton>
    </div>
  );
};

export const Disabled = () => {
  return (
    <div className="flex space-x-2">
      <UploadButton
        disabled
        uploadRoute="bookCover"
        onSuccess={(file) => console.log('uploaded file', file)}
        onError={() => toast.error('Cannot upload in storybook')}
      >
        <UploadIcon />
        Upload a new file
      </UploadButton>

      <UploadButton
        disabled
        uploadRoute="bookCover"
        onSuccess={(file) => console.log('uploaded file', file)}
        onError={() => toast.error('Cannot upload in storybook')}
      >
        Upload a new file
        <UploadIcon />
      </UploadButton>
    </div>
  );
};
