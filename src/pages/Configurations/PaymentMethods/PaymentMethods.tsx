import { SetStateAction, useState, useEffect } from 'react';
import PageBreadcrumb from '../../../components/common/PageBreadCrumb';
import PageMeta from '../../../components/common/PageMeta';

import Label from '../../../components/form/Label';
import Input from '../../../components/form/input/InputField';
import Button from '../../../components/ui/button/Button';
import Alert from '../../../components/ui/alert/Alert';
import { Feedback } from '../../../components/ui/alert/types/AlertFeedback';

import { Lineicons } from '@lineiconshq/react-lineicons';
import { RefreshCircle1ClockwiseOutlined } from '@lineiconshq/free-icons';

import { GymPaymentMethod } from '../../../service/types/GymPaymentMethods';
import { gymPaymentMethodsService } from '../../../service/gymPaymentMethods.service';

import DataTable from './DataTable';

export default function PaymentMethodsList() {
    const [feedback, setFeedback] = useState<Feedback>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [hasLoaded, setHasLoaded] = useState(false);

    const [searchText, setSearchText] = useState('');
    const [listData, setListData] = useState<GymPaymentMethod[]>([]);
    const [pendingIds, setPendingIds] = useState<number[]>([]);

    const getData = async () => {
        try {
            setFeedback(null);
            setIsLoading(true);

            setListData(await gymPaymentMethodsService.getAll());
            setHasLoaded(true);
        } catch (error) {
            console.error('Error al obtener métodos de pago:', error);

            setFeedback({
                variant: 'error',
                title: 'No se pudieron cargar los métodos de pago',
                message:
                    'Verificá tu conexión e intentá nuevamente. Si el problema continúa, contactá al administrador.',
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleSearch = (e: { target: { value: SetStateAction<string> } }) => {
        setSearchText(e.target.value);
    };

    const handleEnabled = async (id: number, enabled: boolean) => {
        setPendingIds((ids) => [...ids, id]);
        setFeedback(null);
        try {
            const updated = await gymPaymentMethodsService.setEnabled(
                id,
                enabled,
            );
            setListData((rows) =>
                rows.map((row) =>
                    row.payment_method_id === id ? updated : row,
                ),
            );
        } catch (error) {
            console.error('Error al guardar medio de pago:', error);
            setFeedback({
                variant: 'error',
                title: 'No se pudo guardar la habilitación',
                message: 'El estado anterior se conserva. Intentá nuevamente.',
            });
        } finally {
            setPendingIds((ids) => ids.filter((pendingId) => pendingId !== id));
        }
    };

    useEffect(() => {
        void Promise.resolve().then(getData);
    }, []);

    return (
        <div>
            <PageMeta
                title="App Gym - Administration Configuration"
                description="Panel de administracion para Configuración"
            />
            <PageBreadcrumb pageTitle="Métodos de pago" />
            <div className="rounded-2xl border border-gray-200 bg-white px-5 py-7 dark:border-gray-800 dark:bg-white/3 xl:px-10 xl:py-12">
                <div className="mx-auto w-full text-center mb-8">
                    <h3 className="mb-4 font-semibold text-gray-800 text-theme-xl dark:text-white/90 sm:text-2xl">
                        Listado de métodos de pago
                    </h3>

                    <p className="text-sm text-gray-500 dark:text-gray-400 sm:text-base">
                        Elegí los medios de pago que acepta este gimnasio. Los
                        nombres pertenecen al catálogo global.
                    </p>

                    {feedback && (
                        <div className="my-4 text-start">
                            <Alert
                                variant={feedback?.variant}
                                title={feedback?.title}
                                message={feedback?.message}
                            />
                        </div>
                    )}
                    {hasLoaded &&
                        !isLoading &&
                        !listData.some((row) => row.enabled) && (
                            <p className="mt-4 text-sm text-warning-700 dark:text-warning-300">
                                No hay medios habilitados. No se podrán
                                registrar cobros ni ventas hasta habilitar uno.
                            </p>
                        )}
                </div>

                {/* Search */}
                <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 max-sm:px-4 mb-3">
                    <div className="space-y-6 w-full">
                        <Label htmlFor="inputTwo">Buscar Método</Label>
                        <Input
                            type="text"
                            id="inputTwo"
                            placeholder="nombre"
                            value={searchText}
                            onChange={handleSearch}
                        />
                    </div>

                    <Button
                        size="sm"
                        variant="outline"
                        onClick={getData}
                        disabled={isLoading || pendingIds.length > 0}
                        startIcon={
                            <Lineicons
                                icon={RefreshCircle1ClockwiseOutlined}
                                size={20}
                                color="grey"
                            />
                        }
                    >
                        Actualizar
                    </Button>
                </div>

                {/* Data Table */}
                <DataTable
                    listData={listData}
                    searchText={searchText}
                    pendingIds={pendingIds}
                    disabled={isLoading}
                    onEnabled={handleEnabled}
                />
            </div>
        </div>
    );
}
