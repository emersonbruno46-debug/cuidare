import type { Professional } from '../types';

export const professionals: Professional[] = [
  {
    id: 'evelyn',
    name: 'Evelyn',
    role: 'Manicure, Pedicure & Nail Designer',
    categories: ['unhas'],
    photoUrl: '/team/evelyn.webp',
    avatarUrl: '/team/thumb_evelyn.webp',
    bio: 'Especialista em embelezamento de mãos e pés. Focada em spa dos pés, cuticulagem perfeita e esmaltações de longa duração.',
    specialties: ['Spa dos Pés', 'Decoração de Unhas', 'Pedicure Avançada'],
    providerType: 'internal',
    whatsapp: '5538991131250'
  },
  {
    id: 'railma',
    name: 'Railma',
    role: 'Hair Stylist, Sobrancelhas & Colorista',
    categories: ['escovas', 'tratamentos', 'quimicas', 'sobrancelhas'],
    photoUrl: '/team/railma.webp',
    avatarUrl: '/team/thumb_railma.webp',
    bio: 'Profissional versátil com mais de 7 anos de experiência, especialista em cuidados capilares, coloração, mechas, cortes femininos e design de sobrancelhas.',
    specialties: ['Coloração & Mechas', 'Cortes Femininos', 'Design de Sobrancelha'],
    providerType: 'internal',
    whatsapp: '5538992697559'
  },
  {
    id: 'maisa',
    name: 'Maísa Rodrigues',
    role: 'Cabeleireira, Penteados & Maquiagem',
    categories: ['maquiagem', 'penteados', 'escovas', 'tratamentos', 'quimicas', 'noivas', 'cursos'],
    photoUrl: '/team/maisa.webp',
    avatarUrl: '/team/thumb_maisa.webp',
    bio: 'Cabeleireira em geral há mais de 20 anos, especialista em mechas, corte e mechas, escova modelada, maquiagem social e penteados sofisticados, além de produção de noivas e cursos para iniciantes.',
    specialties: ['Corte & Mechas', 'Maquiagem Social & Penteado', 'Escova Modelada'],
    specialtyHighlight: 'Noivas, Penteados & Mechas',
    specialtyBadge: 'NOIVAS & MECHAS',
    providerType: 'internal',
    whatsapp: '5538992380097'
  },
  {
    id: 'fabiane',
    name: 'Fabiane',
    role: 'Esteticista & Massoterapeuta',
    categories: ['estetica'],
    photoUrl: '/team/fabiane.webp',
    avatarUrl: '/team/thumb_fabiane.webp',
    bio: 'Especialista em drenagem linfática, cuidados de pele avançados, massagens terapêuticas e depilação a laser de alta tecnologia.',
    specialties: ['Massagem Relaxante', 'Limpeza de Pele Profunda', 'Depilação a Laser'],
    providerType: 'internal'
  },
  {
    id: 'lara',
    name: 'Vitória',
    role: 'Recepção & Atendimento Cuidare',
    categories: [],
    photoUrl: '/team/vitoria.webp',
    avatarUrl: '/team/thumb_vitoria.webp',
    bio: 'Responsável pelo acolhimento, recepção e agendamento de todas as clientes com dedicação, carinho e excelência.',
    specialties: ['Recepção Cuidare', 'Atendimento Humanizado', 'Agendamentos'],
    providerType: 'internal',
    whatsapp: '5538991007706'
  }
];
