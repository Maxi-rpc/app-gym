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

import { MembershipStatus } from '../../../service/types/MembershipStatus';
import { membershipStatusService } from '../../../service/membershipStatus.service';

import DataTable from './DataTable';

export default function MembershipsStatus() {
    const [feedback, setFeedback] = useState<Feedback>(null);
    const [isLoading, setIsLoading] = useState(false);

    const [searchText, setSearchText] = useState('');
    const [listData, setListData] = useState<MembershipStatus[] | []>([]);

    const getData = async () => {
        try {
            setFeedback(null);
            setIsLoading(true);

            const resp = await membershipStatusService.getAll();
            if (resp.error) {
                throw resp.error;
            }

            setListData(resp.data ?? []);
        } catch (error) {
            console.error('Error al obtener estados de membresía:', error);

            setFeedback({
                variant: 'error',
                title: 'No se pudieron cargar los estados de membresía',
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

    useEffect(() => {
        getData();
    }, []);

    return (
        <div>
            <PageMeta
                title="App Gym - Administration Configuration"
                description="Panel de administracion para Configuración"
            />
            <PageBreadcrumb pageTitle="Estados de membresía" />
            <div className="rounded-2xl border border-gray-200 bg-white px-5 py-7 dark:border-gray-800 dark:bg-white/3 xl:px-10 xl:py-12">
                <div className="mx-auto w-full text-center mb-8">
                    <h3 className="mb-4 font-semibold text-gray-800 text-theme-xl dark:text-white/90 sm:text-2xl">
                        Listado de estados de membresía
                    </h3>

                    <p className="text-sm text-gray-500 dark:text-gray-400 sm:text-base">
                        Se muestran los estados de membresía globales de la
                        aplicación.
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
                </div>

                {/* Search */}
                <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 max-sm:px-4 mb-3">
                    <div className="space-y-6 w-full">
                        <Label htmlFor="inputTwo">Buscar Estado</Label>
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
                        disabled={isLoading}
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
                <DataTable listData={listData} searchText={searchText} />
            </div>
        </div>
    );
}
