import ServiceForm from './ServiceForm';
type Props = { onSubmit?: () => void; onClose?: () => void };
export default function FormAdd(props: Props) {
    return <ServiceForm {...props} />;
}
