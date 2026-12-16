import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import Alert from '../../../../components/ui/alert/Alert';
import Button from '../../../../components/ui/button/Button';
import { Modal } from '../../../../components/ui/modal';
import type {
    CreateImageInput,
    Image,
    ImageKind,
} from '../../../../service/types/Images';

type Props = {
    isOpen: boolean;
    image: Image | null;
    onClose: () => void;
    onSave: (payload: CreateImageInput) => Promise<string | null>;
    isSaving: boolean;
};
type ContentProps = Omit<Props, 'isOpen'>;

export default function ImageFormModal({
    isOpen,
    image,
    onClose,
    onSave,
    isSaving,
}: Props) {
    if (!isOpen) return null;
    return (
        <Modal isOpen={isOpen} onClose={onClose} className="max-w-175 m-4">
            <ImageFormContent
                key={image?.id ?? 'new-image'}
                image={image}
                onClose={onClose}
                onSave={onSave}
                isSaving={isSaving}
            />
        </Modal>
    );
}
function ImageFormContent({ image, onClose, onSave, isSaving }: ContentProps) {
    const [name, setName] = useState(image?.name ?? '');
    const [kind, setKind] = useState<ImageKind>(image?.kind ?? 'banner');
    const [file, setFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState(image?.url ?? '');
    const [error, setError] = useState('');
    useEffect(() => {
        if (!previewUrl.startsWith('blob:')) return;
        return () => URL.revokeObjectURL(previewUrl);
    }, [previewUrl]);
    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        const selected = event.target.files?.[0] ?? null;
        if (
            selected &&
            (!['image/jpeg', 'image/png', 'image/webp'].includes(
                selected.type,
            ) ||
                selected.size > 5 * 1024 * 1024)
        ) {
            setError('Seleccioná una imagen JPG, PNG o WebP de hasta 5 MiB.');
            event.target.value = '';
            setFile(null);
            setPreviewUrl(image?.url ?? '');
            return;
        }
        setError('');
        setFile(selected);
        setPreviewUrl(
            selected ? URL.createObjectURL(selected) : (image?.url ?? ''),
        );
    };
    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!name.trim()) {
            setError('Ingresá un nombre para la imagen.');
            return;
        }
        if (!image && !file) {
            setError('Seleccioná un archivo de imagen.');
            return;
        }
        setError('');
        const message = await onSave({
            name: name.trim(),
            kind,
            file: file ?? undefined,
        });
        if (message) setError(message);
    };
    return (
        <div className="max-h-[90vh] overflow-y-auto p-6 dark:bg-gray-900 lg:p-11">
            <div className="mb-6 pr-12">
                <h4 className="text-2xl font-semibold text-gray-800 dark:text-white/90">
                    {image ? 'Editar imagen' : 'Agregar imagen'}
                </h4>
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                    Podés tener un logo y varios banners. Para reemplazar el
                    logo, editalo y seleccioná un archivo nuevo.
                </p>
            </div>
            {error && (
                <div className="mb-5">
                    <Alert
                        variant="error"
                        title="No se pudo guardar"
                        message={error}
                    />
                </div>
            )}
            <form className="space-y-5" onSubmit={handleSubmit}>
                <div>
                    <label
                        className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
                        htmlFor="image-name"
                    >
                        Nombre
                    </label>
                    <input
                        id="image-name"
                        value={name}
                        maxLength={100}
                        onChange={(event) => setName(event.target.value)}
                        className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 py-2.5 text-sm text-gray-800 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
                        placeholder="Ej.: Logo principal"
                    />
                </div>
                <div>
                    <label
                        className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
                        htmlFor="image-kind"
                    >
                        Tipo
                    </label>
                    <select
                        id="image-kind"
                        value={kind}
                        onChange={(event) =>
                            setKind(event.target.value as ImageKind)
                        }
                        className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 text-sm text-gray-800 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
                    >
                        <option value="logo">Logo</option>
                        <option value="banner">Banner</option>
                    </select>
                </div>
                <div>
                    <label
                        className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
                        htmlFor="image-file"
                    >
                        {image
                            ? 'Reemplazar archivo (opcional)'
                            : 'Archivo de imagen'}
                    </label>
                    <input
                        id="image-file"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleFileChange}
                        className="block w-full text-sm text-gray-500 file:mr-4 file:rounded-lg file:border-0 file:bg-brand-50 file:px-4 file:py-2.5 file:text-sm file:font-medium file:text-brand-600 dark:text-gray-400"
                    />
                    <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                        JPG, PNG o WebP; máximo 5 MiB.
                    </p>
                </div>
                {previewUrl && (
                    <div>
                        <p className="mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                            Previsualización
                        </p>
                        <img
                            src={previewUrl}
                            alt="Previsualización de la imagen"
                            className="h-48 w-full rounded-xl border border-gray-200 object-contain dark:border-gray-700"
                        />
                    </div>
                )}
                <div className="flex justify-end gap-3 pt-2">
                    <Button
                        variant="outline"
                        onClick={onClose}
                        disabled={isSaving}
                    >
                        Cancelar
                    </Button>
                    <Button type="submit" disabled={isSaving}>
                        {isSaving ? 'Guardando...' : 'Guardar'}
                    </Button>
                </div>
            </form>
        </div>
    );
}
