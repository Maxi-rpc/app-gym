import { Service } from '../../../../service/types/Service';
import ServiceForm from './ServiceForm';
type Props = {
    onSubmit?: () => void;
    onClose?: () => void;
    defaultData: Service | null;
};
export default function FormEdit({ defaultData, ...props }: Props) {
    return defaultData ? (
        <ServiceForm {...props} defaultData={defaultData} />
    ) : null;
}
