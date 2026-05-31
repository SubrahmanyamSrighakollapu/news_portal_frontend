'use client';

import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';

type Props = {
    open: boolean;
    title: string;
    description?: string;
    confirmText?: string;
    cancelText?: string;
    confirmVariant?: 'primary' | 'secondary' | 'danger';
    loading?: boolean;
    onConfirm: () => void;
    onClose: () => void;
};

export const ConfirmDialog = ({
    open,
    title,
    description,
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    confirmVariant = 'danger',
    loading = false,
    onConfirm,
    onClose
}: Props) => {
    return (
        <Modal
            open={open}
            onClose={onClose}
            title={title}
            description={description}
            size="sm"
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} disabled={loading}>
                        {cancelText}
                    </Button>
                    <Button variant={confirmVariant} onClick={onConfirm} disabled={loading}>
                        {loading ? 'Please wait…' : confirmText}
                    </Button>
                </>
            }
        >
            <div className="text-sm text-muted-foreground">
                {description || 'Are you sure you want to continue?'}
            </div>
        </Modal>
    );
};

