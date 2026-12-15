import { useState } from 'react';
import Form from '../../../../components/form/Form';
import Label from '../../../../components/form/Label';
import Input from '../../../../components/form/input/InputField';
import TextArea from '../../../../components/form/input/TextArea';
import Button from '../../../../components/ui/button/Button';
import Alert from '../../../../components/ui/alert/Alert';
import { Feedback } from '../../../../components/ui/alert/types/AlertFeedback';
import { Service } from '../../../../service/types/Service';
import { serviceService } from '../../../../service/service.service';
type Props = {
    onSubmit?: () => void;
    onClose?: () => void;
    defaultData?: Service;
};
export default function ServiceForm({ onSubmit, onClose, defaultData }: Props) {
    const [name, setName] = useState(defaultData?.name ?? '');
    const [description, setDescription] = useState(
        defaultData?.description ?? '',
    );
    const [price, setPrice] = useState(String(defaultData?.price ?? ''));
    const [duration, setDuration] = useState(
        String(defaultData?.duration_value ?? ''),
    );
    const [unit, setUnit] = useState<'DAY' | 'MONTH'>(
        defaultData?.duration_unit ?? 'DAY',
    );
    const [active, setActive] = useState(defaultData?.active ?? true);
    const [feedback, setFeedback] = useState<Feedback>(null);
    const [saving, setSaving] = useState(false);
    const save = async () => {
        const amount = Number(price);
        const durationValue = Number(duration);
        if (
            !name.trim() ||
            !price.trim() ||
            !Number.isFinite(amount) ||
            amount < 0 ||
            !Number.isSafeInteger(durationValue) ||
            durationValue <= 0
        ) {
            setFeedback({
                variant: 'error',
                title: 'Revisá los datos',
                message:
                    'Indicá un nombre, un precio igual o mayor a cero y una duración entera positiva.',
            });
            return;
        }
        setSaving(true);
        setFeedback(null);
        try {
            const input = {
                name: name.trim(),
                description: description.trim() || null,
                price: amount,
                duration_value: durationValue,
                duration_unit: unit,
                active,
            };
            const result = defaultData
                ? await serviceService.update({ ...input, id: defaultData.id })
                : await serviceService.create(input);
            if (result.error) throw result.error;
            onSubmit?.();
        } catch (error) {
            console.error('Error al guardar servicio:', error);
            setFeedback({
                variant: 'error',
                title: 'No se pudo guardar el servicio',
                message: 'Verificá los datos y volvé a intentarlo.',
            });
        } finally {
            setSaving(false);
        }
    };
    return (
        <Form onSubmit={save} className="flex flex-col gap-4">
            <div>
                <Label htmlFor="service-name">Nombre*</Label>
                <Input
                    id="service-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />
            </div>
            <div>
                <Label htmlFor="service-description">Descripción</Label>
                <TextArea
                    id="service-description"
                    value={description}
                    onChange={setDescription}
                    rows={3}
                />
            </div>
            <div>
                <Label htmlFor="service-price">Precio*</Label>
                <Input
                    id="service-price"
                    type="number"
                    min="0"
                    step={0.01}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                />
            </div>
            <div>
                <Label htmlFor="service-duration">Duración*</Label>
                <Input
                    id="service-duration"
                    type="number"
                    min="1"
                    step={1}
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                />
            </div>
            <div>
                <Label htmlFor="service-unit">Unidad*</Label>
                <select
                    id="service-unit"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value as 'DAY' | 'MONTH')}
                    className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 dark:border-gray-700"
                >
                    <option value="DAY">Días</option>
                    <option value="MONTH">Meses</option>
                </select>
            </div>
            <label className="flex items-center gap-2">
                <input
                    type="checkbox"
                    checked={active}
                    onChange={(e) => setActive(e.target.checked)}
                />{' '}
                Servicio activo
            </label>
            {feedback && (
                <Alert
                    variant={feedback.variant}
                    title={feedback.title}
                    message={feedback.message}
                />
            )}
            <div className="flex justify-end gap-3">
                <Button
                    size="sm"
                    variant="outline"
                    type="button"
                    onClick={onClose}
                >
                    Cerrar
                </Button>
                <Button size="sm" type="submit" disabled={saving}>
                    {saving ? 'Guardando...' : 'Guardar'}
                </Button>
            </div>
        </Form>
    );
}
