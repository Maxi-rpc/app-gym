// Assume these icons are imported from an icon library
import { Lineicons } from '@lineiconshq/react-lineicons';
import { Gear1Outlined } from '@lineiconshq/free-icons';

import { NavItem } from './types/NavItem';

const otherItems: NavItem[] = [
    {
        icon: <Lineicons icon={Gear1Outlined} size={40} />,
        name: 'Configuración',
        requiredRoles: ['Admin', 'Profesor'],
        subItems: [
            {
                name: 'Roles',
                path: '/configurations/roles',
                requiredRoles: ['Admin'],
                pro: false,
            },
            {
                name: 'Estados de usuario',
                path: '/configurations/user-status',
                requiredRoles: ['Admin'],
                pro: false,
            },

            {
                name: 'Estados de membresía',
                path: '/configurations/membership-status',
                requiredRoles: ['Admin'],
                pro: false,
            },
            {
                name: 'Estados de pago',
                path: '/configurations/payment-status',
                requiredRoles: ['Admin'],
                pro: false,
            },
            {
                name: 'Métodos de pago',
                path: '/configurations/payment-methods',
                requiredRoles: ['Admin'],
                pro: false,
            },
            {
                name: 'Servicios',
                path: '/configurations/services',
                requiredRoles: ['Admin'],
                pro: false,
            },
            {
                name: 'Categorías de productos',
                path: '/configurations/product-categories',
                requiredRoles: ['Admin'],
                pro: false,
            },
            {
                name: 'Estados de productos',
                path: '/configurations/product-status',
                requiredRoles: ['Admin'],
                pro: false,
            },
            {
                name: 'Carrusel de terminal',
                path: '/configurations/terminal-banners',
                requiredRoles: ['Admin'],
                pro: false,
            },
            {
                name: 'Imágenes',
                path: '/configurations/images',
                requiredRoles: ['Admin'],
                pro: false,
            },
        ],
    },
];

export default otherItems;
