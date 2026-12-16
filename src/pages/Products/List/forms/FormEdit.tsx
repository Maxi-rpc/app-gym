import { useState, useEffect } from 'react';

import Label from '../../../../components/form/Label';
import Input from '../../../../components/form/input/InputField';
import Button from '../../../../components/ui/button/Button';
import Alert from '../../../../components/ui/alert/Alert';
import Select from '../../../../components/form/Select';
import { Feedback } from '../../../../components/ui/alert/types/AlertFeedback';
import IconSpinner from '../../../../components/ui/button/IconSpinner';

import { productService } from '../../../../service/products.service';
import { Product } from '../../../../service/types/Product';
import { productCategoriesService } from '../../../../service/productCategories.service';
import { ProductCategories } from '../../../../service/types/ProductCategories';
import { ProductStatus } from '../../../../service/types/ProductStatus';
import { productStatusService } from '../../../../service/productStatus.service';

type Props = {
    onSubmit?: () => void;
    onClose?: () => void;
    defaultData: Product | null;
};

export default function FormEdit({ onSubmit, onClose, defaultData }: Props) {
    const [feedback, setFeedback] = useState<Feedback>(null);
    const [isLoading, setIsLoading] = useState(false);

    const [formData, setFormData] = useState({
        id: defaultData?.id || '',
        name: defaultData?.name || '',
        description: defaultData?.description || '',
        category: defaultData?.category?.id || 0,
        sku: defaultData?.sku || '',
        barcode: defaultData?.barcode || '',
        cost_price: defaultData?.cost_price || 0,
        sale_price: defaultData?.sale_price || 0,
        minimum_stock: defaultData?.minimum_stock || 0,
        status: defaultData?.status?.id || 1,
        image: defaultData?.image || '',
    });
    const [listCategories, setListCategories] = useState<
        { value: string; label: string }[]
    >([]);
    const [categoriesLoading, setCategoriesLoading] = useState(true);
    const [categoriesError, setCategoriesError] = useState(false);

    const [listStatus, setListStatus] = useState([
        { value: 'SIN DATOS', label: 'SIN DATOS' },
    ]);

    const handleClose = () => {
        setFeedback(null);
        onSubmit?.();
        onClose?.();
    };

    const handleSubmit = async () => {
        try {
            setFeedback(null);
            setIsLoading(true);

            // Validación básica
            if (
                !formData.name.trim() ||
                !Number.isInteger(formData.category) ||
                formData.category <= 0 ||
                categoriesLoading ||
                categoriesError ||
                !listCategories.some(
                    (item) => Number(item.value) === formData.category,
                ) ||
                !Number.isFinite(Number(formData.cost_price)) ||
                Number(formData.cost_price) < 0 ||
                !Number.isFinite(Number(formData.sale_price)) ||
                Number(formData.sale_price) < 0 ||
                !Number.isInteger(Number(formData.minimum_stock)) ||
                Number(formData.minimum_stock) < 0
            ) {
                setFeedback({
                    variant: 'info',
                    title: 'Revisá los datos obligatorios',
                    message:
                        'Indicá categoría y valores numéricos válidos sin negativos.',
                });
                return;
            }

            const resp = await productService.update(formData);
            if (resp.error) {
                throw resp.error;
            }

            setFeedback({
                variant: 'success',
                title: 'Registro guardado.',
                message: resp?.data?.message,
            });
        } catch (error) {
            console.error('Error al guardar registro:', error);

            setFeedback({
                variant: 'error',
                title: 'No se puede guardar registro',
                message:
                    'Verificá tu conexión e intentá nuevamente. Si el problema continúa, contactá al administrador.',
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = event.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSelectChange = (value: string) => {
        setFormData((prev) => ({
            ...prev,
            category: Number(value),
        }));
    };

    const handleSelectChangeStatus = (value: string) => {
        setFormData((prev) => ({
            ...prev,
            status: Number(value),
        }));
    };

    const getData = async () => {
        setCategoriesLoading(true);
        try {
            const resp = await productCategoriesService.getAll();
            if (resp.error) {
                throw resp.error;
            }

            const resp_status = await productStatusService.getAll();
            if (resp_status.error) {
                throw resp_status.error;
            }

            const categories = resp?.data?.map((item: ProductCategories) => {
                return { value: String(item?.id), label: item?.name };
            });

            const options = categories ?? [];
            if (
                defaultData?.category &&
                !options.some(
                    (item: { value: string }) =>
                        Number(item.value) === defaultData.category.id,
                )
            ) {
                options.push({
                    value: String(defaultData.category.id),
                    label: `${defaultData.category.name} (inactiva, actual)`,
                });
            }
            setListCategories(options);
            setCategoriesError(false);

            const prod_status = resp_status?.data?.map(
                (item: ProductStatus) => {
                    return { value: String(item?.id), label: item?.name };
                },
            );

            setListStatus(prod_status ?? []);
        } catch (error) {
            setCategoriesError(true);
            console.error('Error al obtener datos:', error);

            setFeedback({
                variant: 'error',
                title: 'No se puede cargar datos',
                message:
                    'Verificá tu conexión e intentá nuevamente. Si el problema continúa, contactá al administrador.',
            });
        } finally {
            setCategoriesLoading(false);
        }
    };

    useEffect(() => {
        void Promise.resolve().then(getData);
    }, []);

    return (
        <form className="flex flex-col">
            <div className="px-2 overflow-y-auto custom-scrollbar">
                <div className="px-2 h-112.5 overflow-y-auto custom-scrollbar">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
                        <div className="col-span-2 md:col-span-1">
                            <Label>Nombre*</Label>
                            <Input
                                type="text"
                                value={formData.name}
                                name="name"
                                onChange={handleChange}
                            />
                        </div>

                        <div className="col-span-2 md:col-span-1">
                            <Label>Descripción</Label>
                            <Input
                                type="text"
                                value={formData.description}
                                name="description"
                                onChange={handleChange}
                            />
                        </div>

                        <div className="col-span-2 md:col-span-1">
                            <Label>Categoría*</Label>
                            <Select
                                options={listCategories}
                                value={
                                    formData.category
                                        ? String(formData.category)
                                        : ''
                                }
                                disabled={
                                    categoriesLoading ||
                                    categoriesError ||
                                    listCategories.length === 0
                                }
                                placeholder={
                                    categoriesLoading
                                        ? 'Cargando...'
                                        : 'Seleccionar una opción'
                                }
                                onChange={handleSelectChange}
                                className="dark:bg-dark-900"
                            />
                        </div>

                        <div className="col-span-2 md:col-span-1">
                            <Label>SKU</Label>
                            <Input
                                type="text"
                                value={formData.sku}
                                name="sku"
                                onChange={handleChange}
                            />
                        </div>

                        <div className="col-span-2 md:col-span-1">
                            <Label>Barcode</Label>
                            <Input
                                type="text"
                                value={formData.barcode}
                                name="barcode"
                                onChange={handleChange}
                            />
                        </div>

                        <div className="col-span-2 md:col-span-1">
                            <Label>Precio de Costo*</Label>
                            <Input
                                type="number"
                                value={formData.cost_price}
                                name="cost_price"
                                onChange={handleChange}
                            />
                        </div>

                        <div className="col-span-2 md:col-span-1">
                            <Label>Precio de Venta*</Label>
                            <Input
                                type="number"
                                value={formData.sale_price}
                                name="sale_price"
                                onChange={handleChange}
                            />
                        </div>

                        <div className="col-span-2 md:col-span-1">
                            <Label>Stock*</Label>
                            <Input
                                type="number"
                                value={defaultData?.stock ?? 0}
                                name="stock"
                                disabled
                            />
                        </div>

                        <div className="col-span-2 md:col-span-1">
                            <Label>Min Stock*</Label>
                            <Input
                                type="number"
                                value={formData.minimum_stock}
                                name="minimum_stock"
                                onChange={handleChange}
                            />
                        </div>

                        <div className="col-span-2 md:col-span-1">
                            <Label>Imagen - URL</Label>
                            <Input
                                type="text"
                                value={formData.image}
                                name="image"
                                onChange={handleChange}
                            />
                        </div>

                        <div className="col-span-2 md:col-span-1">
                            <Label>Estado*</Label>
                            <Select
                                options={listStatus}
                                value={String(formData.status)}
                                placeholder="Selecionar una opción"
                                onChange={handleSelectChangeStatus}
                                className="dark:bg-dark-900"
                            />
                        </div>
                    </div>
                </div>
            </div>
            <div className="flex items-center gap-3 px-2 mt-6 justify-end">
                <Button size="sm" variant="outline" onClick={handleClose}>
                    Cerrar
                </Button>
                <Button
                    size="sm"
                    onClick={handleSubmit}
                    disabled={
                        isLoading ||
                        categoriesLoading ||
                        categoriesError ||
                        listCategories.length === 0
                    }
                >
                    {isLoading && <IconSpinner />}
                    Guardar
                </Button>
            </div>
            <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-2 mt-3">
                {feedback && (
                    <div className="col-span-2 text-start">
                        <Alert
                            variant={feedback?.variant}
                            title={feedback?.title}
                            message={feedback?.message}
                        />
                    </div>
                )}
            </div>
        </form>
    );
}
