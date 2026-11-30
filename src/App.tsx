import React, { useState, useMemo, useRef } from 'react';
import {
  Home,
  Trees,
  Building2,
  Plus,
  Calendar as CalendarIcon,
  FileText,
  Download,
  CheckCircle2,
  Clock,
  Edit3,
  Trash2,
  ChevronRight,
  ChevronLeft,
  PieChart,
  Wallet,
  Upload,
  X,
  BellRing,
  Repeat,
  Calculator,
  FileSignature,
  Sparkles,
  Check,
  Users,
  Eye
} from 'lucide-react';

// ============================================================================
// UTILIDADES DE FORMATO Y FECHAS (COP SIN DECIMALES)
// ============================================================================

/**
 * Formatea un número como Pesos Colombianos (COP) sin decimales.
 * Ejemplo: 1500000 -> "$ 1.500.000"
 */
function formatCOP(value: any): string {
  const num = Number(value) || 0;
  const rounded = Math.round(num);
  const sign = rounded < 0 ? '-' : '';
  const absStr = Math.abs(rounded)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${sign}$ ${absStr}`;
}

/**
 * Obtiene la fecha local actual en formato YYYY-MM-DD evitando desfases por zona horaria.
 */
function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Obtiene el mes actual en formato YYYY-MM.
 */
function getCurrentMonthKey(): string {
  return getTodayISO().slice(0, 7);
}

/**
 * Formatea YYYY-MM-DD a legible en español sin desfase UTC.
 */
function formatDateReadable(dateStr: any): string {
  if (!dateStr) return 'Sin fecha';
  const parts = String(dateStr).split('-');
  if (parts.length !== 3) return String(dateStr);
  const year = Number(parts[0]);
  const month = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  const dateObj = new Date(year, month, day);
  return dateObj.toLocaleDateString('es-CO', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

/**
 * Calcula días entre dos fechas YYYY-MM-DD.
 */
function diffDaysISO(startStr: string, endStr: string): number {
  if (!startStr || !endStr) return 1;
  const [sy, sm, sd] = startStr.split('-').map(Number);
  const [ey, em, ed] = endStr.split('-').map(Number);
  const t1 = Date.UTC(sy, sm - 1, sd);
  const t2 = Date.UTC(ey, em - 1, ed);
  const days = Math.round((t2 - t1) / (1000 * 60 * 60 * 24));
  return Math.max(1, days);
}

// ============================================================================
// CATÁLOGOS DE CATEGORÍAS
// ============================================================================

const INCOME_CATEGORIES = [
  'Canon de Arrendamiento',
  'Reserva Finca',
  'Saldo Reserva Finca',
  'Aporte de Socio / Capital',
  'Otro Ingreso'
];

const EXPENSE_CATEGORIES = [
  'Administración',
  'Salario Mayordomo',
  'Servicios Públicos',
  'Internet y Conectividad',
  'Comisiones',
  'Aseo, Piscina y Jardín',
  'Mantenimiento y Reparaciones',
  'Cuota Crédito Hipotecario',
  'Seguro de Vida Crédito',
  'Abono Extra a Capital',
  'Escrituras y Gastos Notariales',
  'Remodelación / Obra Gris',
  'Otro Gasto'
];

// ============================================================================
// DATOS INICIALES DE EJEMPLO (LISTOS PARA USAR Y EDITAR)
// ============================================================================

function createInitialProperties(): any[] {
  const currentMonth = getCurrentMonthKey();
  const prevMonthDate = new Date();
  prevMonthDate.setMonth(prevMonthDate.getMonth() - 1);
  const prevMonthStr = `${prevMonthDate.getFullYear()}-${String(
    prevMonthDate.getMonth() + 1
  ).padStart(2, '0')}`;

  return [
    {
      id: 'prop-casa-1',
      name: 'Casa Norte (Arriendo 1)',
      type: 'rental',
      address: 'Conjunto Residencial Arrayanes, Casa 14',
      monthlyRentExpected: 1850000,
      transactions: [
        {
          id: 'tx-c1-1',
          type: 'income',
          category: 'Canon de Arrendamiento',
          amount: 1850000,
          date: `${prevMonthStr}-05`,
          description: `Arriendo mes ${prevMonthStr}`,
          receiptName: ''
        },
        {
          id: 'tx-c1-2',
          type: 'expense',
          category: 'Administración',
          amount: 240000,
          date: `${prevMonthStr}-08`,
          description: `Administración mes ${prevMonthStr}`,
          receiptName: ''
        }
      ],
      obligations: [
        {
          id: 'ob-c1-1',
          title: 'Cobro Canon de Arriendo Mensual',
          kind: 'income',
          category: 'Canon de Arrendamiento',
          amount: 1850000,
          dueDay: 5,
          recurrence: 'monthly',
          lastPaidMonth: prevMonthStr
        },
        {
          id: 'ob-c1-2',
          title: 'Pago Administración Mensual',
          kind: 'expense',
          category: 'Administración',
          amount: 240000,
          dueDay: 10,
          recurrence: 'monthly',
          lastPaidMonth: prevMonthStr
        }
      ]
    },
    {
      id: 'prop-casa-2',
      name: 'Casa Sur (Arriendo 2)',
      type: 'rental',
      address: 'Urbanización El Bosque, Casa 7',
      monthlyRentExpected: 1600000,
      transactions: [
        {
          id: 'tx-c2-1',
          type: 'income',
          category: 'Canon de Arrendamiento',
          amount: 1600000,
          date: `${prevMonthStr}-06`,
          description: `Arriendo mes ${prevMonthStr}`,
          receiptName: ''
        },
        {
          id: 'tx-c2-2',
          type: 'expense',
          category: 'Administración',
          amount: 195000,
          date: `${prevMonthStr}-09`,
          description: `Administración mes ${prevMonthStr}`,
          receiptName: ''
        }
      ],
      obligations: [
        {
          id: 'ob-c2-1',
          title: 'Cobro Canon de Arriendo Mensual',
          kind: 'income',
          category: 'Canon de Arrendamiento',
          amount: 1600000,
          dueDay: 6,
          recurrence: 'monthly',
          lastPaidMonth: prevMonthStr
        },
        {
          id: 'ob-c2-2',
          title: 'Pago Administración Mensual',
          kind: 'expense',
          category: 'Administración',
          amount: 195000,
          dueDay: 12,
          recurrence: 'monthly',
          lastPaidMonth: prevMonthStr
        }
      ]
    },
    {
      id: 'prop-casa-3',
      name: 'Casa Centro (Arriendo 3)',
      type: 'rental',
      address: 'Barrio La Floresta, Casa 22',
      monthlyRentExpected: 1450000,
      transactions: [
        {
          id: 'tx-c3-1',
          type: 'income',
          category: 'Canon de Arrendamiento',
          amount: 1450000,
          date: `${prevMonthStr}-04`,
          description: `Arriendo mes ${prevMonthStr}`,
          receiptName: ''
        },
        {
          id: 'tx-c3-2',
          type: 'expense',
          category: 'Administración',
          amount: 170000,
          date: `${prevMonthStr}-07`,
          description: `Administración mes ${prevMonthStr}`,
          receiptName: ''
        }
      ],
      obligations: [
        {
          id: 'ob-c3-1',
          title: 'Cobro Canon de Arriendo Mensual',
          kind: 'income',
          category: 'Canon de Arrendamiento',
          amount: 1450000,
          dueDay: 5,
          recurrence: 'monthly',
          lastPaidMonth: prevMonthStr
        },
        {
          id: 'ob-c3-2',
          title: 'Pago Administración Mensual',
          kind: 'expense',
          category: 'Administración',
          amount: 170000,
          dueDay: 10,
          recurrence: 'monthly',
          lastPaidMonth: prevMonthStr
        }
      ]
    },
    {
      id: 'prop-finca',
      name: 'Finca Santa Elena',
      type: 'farm',
      address: 'Vereda El Mirador, Km 8',
      monthlyRentExpected: 0,
      transactions: [
        {
          id: 'tx-f-1',
          type: 'income',
          category: 'Reserva Finca',
          amount: 1200000,
          date: `${prevMonthStr}-15`,
          description: 'Reserva fin de semana - Familia Gómez',
          receiptName: ''
        },
        {
          id: 'tx-f-2',
          type: 'expense',
          category: 'Salario Mayordomo',
          amount: 950000,
          date: `${prevMonthStr}-28`,
          description: 'Quincena / salario mayordomo',
          receiptName: ''
        },
        {
          id: 'tx-f-3',
          type: 'expense',
          category: 'Aseo, Piscina y Jardín',
          amount: 180000,
          date: `${prevMonthStr}-18`,
          description: 'Cloro, insumos aseo y mantenimiento piscina',
          receiptName: ''
        }
      ],
      obligations: [
        {
          id: 'ob-f-1',
          title: 'Salario Mayordomo',
          kind: 'expense',
          category: 'Salario Mayordomo',
          amount: 950000,
          dueDay: 28,
          recurrence: 'monthly',
          lastPaidMonth: prevMonthStr
        },
        {
          id: 'ob-f-2',
          title: 'Internet y Servicios Públicos',
          kind: 'expense',
          category: 'Internet y Conectividad',
          amount: 165000,
          dueDay: 18,
          recurrence: 'monthly',
          lastPaidMonth: ''
        },
        {
          id: 'ob-f-3',
          title: 'Servicio de Aseo / Piscina (Variable)',
          kind: 'expense',
          category: 'Aseo, Piscina y Jardín',
          amount: 150000,
          dueDay: 15,
          recurrence: 'variable',
          lastPaidMonth: ''
        }
      ],
      reservations: [
        {
          id: 'res-1',
          guestName: 'Carlos Restrepo',
          guestsCount: 10,
          checkIn: `${currentMonth}-12`,
          checkOut: `${currentMonth}-14`,
          totalAmount: 1800000,
          paidAmount: 900000,
          notes: 'Solicitan leña para fogata y llegada desde las 2:00 PM.'
        },
        {
          id: 'res-2',
          guestName: 'Marcela Quintero',
          guestsCount: 8,
          checkIn: `${currentMonth}-20`,
          checkOut: `${currentMonth}-22`,
          totalAmount: 1500000,
          paidAmount: 1500000,
          notes: 'Pago completo confirmado.'
        }
      ]
    },
    {
      id: 'prop-obra-gris',
      name: 'Apartamento Obra Gris (Crédito)',
      type: 'construction',
      address: 'Proyecto Altos del Parque, Apto 602',
      monthlyRentExpected: 0,
      aptPrice: 213500000,
      mortgageInitial: 170000000,
      cesantiasUser: 7400000,
      userInitial: 25450000,
      uncleInitial: 18050000,
      deedsAmount: 4200000,
      remodelEstimated: 40000000,
      annualEffectiveRate: 11.8,
      monthlyNominalRate: 0.93,
      rateMode: 'EA',
      termMonths: 180,
      lifeInsuranceMonthly: 85000,
      initialValuesLoaded: true,
      contributions: [
        {
          id: 'c-1',
          contributor: 'user',
          destination: 'Cuota Inicial Apartamento',
          amount: 25450000,
          date: `${prevMonthStr}-01`,
          note: 'Aporte inicial propio + cesantías $7.400.000'
        },
        {
          id: 'c-2',
          contributor: 'uncle',
          destination: 'Cuota Inicial Apartamento',
          amount: 18050000,
          date: `${prevMonthStr}-01`,
          note: 'Aporte inicial de mi tío para cuota inicial'
        }
      ],
      transactions: [
        {
          id: 'tx-og-1',
          type: 'expense',
          category: 'Escrituras y Gastos Notariales',
          amount: 4200000,
          date: `${prevMonthStr}-10`,
          description: 'Escrituración y registro a mi nombre',
          paidBy: 'user',
          userPaidAmount: 4200000,
          capitalPart: 0,
          receiptName: ''
        },
        {
          id: 'tx-og-2',
          type: 'expense',
          category: 'Cuota Crédito Hipotecario',
          amount: 2050000,
          date: `${prevMonthStr}-20`,
          description: 'Cuota corriente crédito compartida',
          paidBy: 'both',
          userPaidAmount: 1025000,
          capitalPart: 420000,
          receiptName: ''
        }
      ],
      obligations: [
        {
          id: 'ob-og-1',
          title: 'Cuota Mensual Crédito Hipotecario',
          kind: 'expense',
          category: 'Cuota Crédito Hipotecario',
          amount: 2050000,
          dueDay: 20,
          recurrence: 'monthly',
          lastPaidMonth: prevMonthStr
        },
        {
          id: 'ob-og-2',
          title: 'Administración Obra Gris',
          kind: 'expense',
          category: 'Administración',
          amount: 160000,
          dueDay: 15,
          recurrence: 'monthly',
          lastPaidMonth: ''
        }
      ]
    }
  ];
}

// ============================================================================
// SIMULADOR DE LECTURA DE COMPROBANTE / FACTURA CON IA (IMAGEN O PDF)
// ============================================================================

async function analyzeReceiptWithAI(file: File): Promise<{
  amount: number;
  date: string;
  category: string;
  description: string;
  receiptName: string;
}> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const cleanName = (file?.name || '').toLowerCase();
      let suggestedAmount = 240000;
      let suggestedCategory = 'Servicios Públicos';
      let suggestedDescription = `Comprobante ${file?.name || 'adjunto'}`;

      if (cleanName.includes('admin') || cleanName.includes('admon')) {
        suggestedAmount = 240000;
        suggestedCategory = 'Administración';
        suggestedDescription = 'Pago administración según comprobante';
      } else if (
        cleanName.includes('aseo') ||
        cleanName.includes('piscina') ||
        cleanName.includes('cloro')
      ) {
        suggestedAmount = 165000;
        suggestedCategory = 'Aseo, Piscina y Jardín';
        suggestedDescription = 'Insumos de aseo / mantenimiento según factura';
      } else if (cleanName.includes('mayordomo') || cleanName.includes('nomina')) {
        suggestedAmount = 950000;
        suggestedCategory = 'Salario Mayordomo';
        suggestedDescription = 'Pago salario mayordomo según soporte';
      } else if (cleanName.includes('escritura') || cleanName.includes('notaria')) {
        suggestedAmount = 3200000;
        suggestedCategory = 'Escrituras y Gastos Notariales';
        suggestedDescription = 'Gastos notariales y escrituración';
      } else if (
        cleanName.includes('credito') ||
        cleanName.includes('hipoteca') ||
        cleanName.includes('banco')
      ) {
        suggestedAmount = 2000000;
        suggestedCategory = 'Cuota Crédito Hipotecario';
        suggestedDescription = 'Soporte transferencia cuota hipotecaria';
      }

      resolve({
        amount: suggestedAmount,
        date: getTodayISO(),
        category: suggestedCategory,
        description: suggestedDescription,
        receiptName: file?.name || 'comprobante.jpg'
      });
    }, 650);
  });
}

// ============================================================================
// COMPONENTE PRINCIPAL DE LA APLICACIÓN
// ============================================================================

export default function App() {
  const [properties, setProperties] = useState<any[]>(() => createInitialProperties());
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'movements' | 'obligations' | 'special'>(
    'overview'
  );

  // Modales y vistas auxiliares
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [editingTxId, setEditingTxId] = useState<string | null>(null);
  const [confirmModalData, setConfirmModalData] = useState<any>(null);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [historyGroupMode, setHistoryGroupMode] = useState<'category' | 'date'>('category');
  const [isAddPropModalOpen, setIsAddPropModalOpen] = useState(false);
  const [isObligationModalOpen, setIsObligationModalOpen] = useState(false);
  const [payingObligationItem, setPayingObligationItem] = useState<any>(null);
  const [payObligationDate, setPayObligationDate] = useState(getTodayISO());
  const [payObligationAmount, setPayObligationAmount] = useState('');
  const [payObligationPaidBy, setPayObligationPaidBy] = useState('user');
  const [payObligationUserAmt, setPayObligationUserAmt] = useState('');
  const [payObligationCapitalPart, setPayObligationCapitalPart] = useState('0');

  // Formulario de Movimiento (Crear / Editar)
  const [txPropId, setTxPropId] = useState('prop-casa-1');
  const [txType, setTxType] = useState<'expense' | 'income'>('expense');
  const [txCategory, setTxCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [txAmount, setTxAmount] = useState('');
  const [txDate, setTxDate] = useState(getTodayISO());
  const [txDescription, setTxDescription] = useState('');
  const [txReceiptName, setTxReceiptName] = useState('');
  const [txPaidBy, setTxPaidBy] = useState<'user' | 'uncle' | 'both'>('user');
  const [txUserPaidAmount, setTxUserPaidAmount] = useState('');
  const [txCapitalPart, setTxCapitalPart] = useState('0');
  const [isScanningReceipt, setIsScanningReceipt] = useState(false);
  const receiptInputRef = useRef<HTMLInputElement | null>(null);

  // Formulario Nueva Propiedad
  const [newPropName, setNewPropName] = useState('');
  const [newPropType, setNewPropType] = useState<'rental' | 'farm' | 'construction'>('rental');
  const [newPropAddress, setNewPropAddress] = useState('');
  const [newPropRent, setNewPropRent] = useState('1500000');

  // Formulario Nueva Obligación / Pago Fijo o Variable
  const [obTitle, setObTitle] = useState('');
  const [obKind, setObKind] = useState<'expense' | 'income'>('expense');
  const [obCategory, setObCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [obAmount, setObAmount] = useState('');
  const [obDueDay, setObDueDay] = useState('15');
  const [obRecurrence, setObRecurrence] = useState<'monthly' | 'variable'>('monthly');

  // Notificación suave en pantalla
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? '' : prev));
    }, 3200);
  };

  // ==========================================================================
  // CÁLCULOS INDEPENDIENTES POR PROPIEDAD
  // ==========================================================================

  const getPropertyMetrics = (prop: any) => {
    const txs = Array.isArray(prop.transactions) ? prop.transactions : [];
    const totalIncome = txs
      .filter((t: any) => t.type === 'income')
      .reduce((sum: number, t: any) => sum + (Number(t.amount) || 0), 0);
    const totalExpense = txs
      .filter((t: any) => t.type === 'expense')
      .reduce((sum: number, t: any) => sum + (Number(t.amount) || 0), 0);
    const netBalance = totalIncome - totalExpense;

    const currentMonth = getCurrentMonthKey();
    const pendingObligations = (prop.obligations || []).filter((ob: any) => {
      if (ob.recurrence === 'variable') return false;
      return ob.lastPaidMonth !== currentMonth;
    });

    const variableObligations = (prop.obligations || []).filter(
      (ob: any) => ob.recurrence === 'variable'
    );

    const pendingReservationsBalance = (prop.reservations || []).reduce((sum: number, r: any) => {
      const rem = Math.max(0, (Number(r.totalAmount) || 0) - (Number(r.paidAmount) || 0));
      return sum + rem;
    }, 0);

    return {
      totalIncome,
      totalExpense,
      netBalance,
      pendingObligations,
      variableObligations,
      pendingReservationsBalance
    };
  };

  const selectedProperty = useMemo(
    () => properties.find((p) => p.id === selectedPropertyId) || null,
    [properties, selectedPropertyId]
  );

  const allPendingObligations = useMemo(() => {
    const currentMonth = getCurrentMonthKey();
    const list: any[] = [];
    for (const prop of properties) {
      for (const ob of prop.obligations || []) {
        if (ob.recurrence !== 'variable' && ob.lastPaidMonth !== currentMonth) {
          list.push({
            ...ob,
            propertyId: prop.id,
            propertyName: prop.name,
            propertyType: prop.type
          });
        }
      }
    }
    return list.sort((a, b) => (Number(a.dueDay) || 1) - (Number(b.dueDay) || 1));
  }, [properties]);

  const allPendingReservations = useMemo(() => {
    const items: any[] = [];
    for (const prop of properties) {
      for (const res of prop.reservations || []) {
        const balanceDue = Math.max(
          0,
          (Number(res.totalAmount) || 0) - (Number(res.paidAmount) || 0)
        );
        if (balanceDue > 0) {
          items.push({
            ...res,
            propertyId: prop.id,
            propertyName: prop.name,
            balanceDue
          });
        }
      }
    }
    return items;
  }, [properties]);

  // ==========================================================================
  // MANEJO DE MOVIMIENTOS (CREAR, EDITAR, CONFIRMAR, ELIMINAR)
  // ==========================================================================

  const openNewTxModal = (
    defaultPropId: string | null = null,
    defaultType: 'expense' | 'income' = 'expense'
  ) => {
    const targetPropId = defaultPropId || selectedPropertyId || properties[0]?.id || 'prop-casa-1';
    setEditingTxId(null);
    setTxPropId(targetPropId);
    setTxType(defaultType);
    setTxCategory(defaultType === 'income' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0]);
    setTxAmount('');
    setTxDate(getTodayISO());
    setTxDescription('');
    setTxReceiptName('');
    setTxPaidBy('user');
    setTxUserPaidAmount('');
    setTxCapitalPart('0');
    setIsTxModalOpen(true);
  };

  const openEditTxModal = (propId: string, tx: any) => {
    setEditingTxId(tx.id);
    setTxPropId(propId);
    setTxType(tx.type || 'expense');
    setTxCategory(
      tx.category || (tx.type === 'income' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0])
    );
    setTxAmount(String(tx.amount || ''));
    setTxDate(tx.date || getTodayISO());
    setTxDescription(tx.description || '');
    setTxReceiptName(tx.receiptName || '');
    setTxPaidBy(tx.paidBy || 'user');
    setTxUserPaidAmount(
      tx.userPaidAmount !== undefined && tx.userPaidAmount !== null
        ? String(tx.userPaidAmount)
        : ''
    );
    setTxCapitalPart(
      tx.capitalPart !== undefined && tx.capitalPart !== null ? String(tx.capitalPart) : '0'
    );
    setIsTxModalOpen(true);
  };

  const handleReceiptUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsScanningReceipt(true);
    try {
      const parsed = await analyzeReceiptWithAI(file);
      setTxAmount(String(parsed.amount));
      setTxDate(parsed.date);
      setTxCategory(parsed.category);
      setTxDescription(parsed.description);
      setTxReceiptName(parsed.receiptName);
      showToast('Factura/comprobante leído. Revisa y confirma el registro.');
    } catch {
      showToast('No se pudo leer el comprobante automáticamente.');
    } finally {
      setIsScanningReceipt(false);
    }
  };

  const handleRequestSaveTx = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(txAmount);
    if (!numericAmount || numericAmount <= 0) {
      showToast('Ingresa un valor mayor a cero.');
      return;
    }

    const targetProp = properties.find((p) => p.id === txPropId);
    const resolvedUserPaid =
      txPaidBy === 'both'
        ? txUserPaidAmount !== ''
          ? Math.max(0, Math.min(numericAmount, Number(txUserPaidAmount) || 0))
          : Math.round(numericAmount / 2)
        : txPaidBy === 'user'
        ? numericAmount
        : 0;

    const payload = {
      id: editingTxId || `tx-${Date.now()}`,
      type: txType,
      category: txCategory,
      amount: numericAmount,
      date: txDate || getTodayISO(),
      description:
        txDescription.trim() || `${txCategory} (${formatDateReadable(txDate || getTodayISO())})`,
      receiptName: txReceiptName || '',
      paidBy: txPaidBy,
      userPaidAmount: resolvedUserPaid,
      capitalPart: Math.max(0, Number(txCapitalPart) || 0)
    };

    setConfirmModalData({
      title: editingTxId
        ? '¿Confirmar edición de movimiento?'
        : '¿Seguro que deseas registrar este movimiento?',
      propertyName: targetProp ? targetProp.name : 'Propiedad',
      payload,
      isEdit: Boolean(editingTxId),
      propId: txPropId
    });
  };

  const commitConfirmedTx = () => {
    if (!confirmModalData) return;
    const { propId, payload, isEdit } = confirmModalData;

    setProperties((prev) =>
      prev.map((prop) => {
        if (prop.id !== propId) return prop;
        const existing = prop.transactions || [];
        const updatedTxs = isEdit
          ? existing.map((item: any) => (item.id === payload.id ? payload : item))
          : [...existing, payload];

        updatedTxs.sort((a: any, b: any) => String(b.date).localeCompare(String(a.date)));

        return {
          ...prop,
          transactions: updatedTxs
        };
      })
    );

    setConfirmModalData(null);
    setIsTxModalOpen(false);
    setEditingTxId(null);
    showToast(isEdit ? 'Movimiento actualizado y ordenado por fecha.' : 'Movimiento registrado.');
  };

  const handleDeleteTx = (propId: string, txId: string) => {
    setProperties((prev) =>
      prev.map((prop) => {
        if (prop.id !== propId) return prop;
        return {
          ...prop,
          transactions: (prop.transactions || []).filter((t: any) => t.id !== txId)
        };
      })
    );
    showToast('Movimiento eliminado.');
  };

  // ==========================================================================
  // OBLIGACIONES FIJAS MENSUALES Y VARIABLES (PAGO CON FECHA EDITABLE)
  // ==========================================================================

  const handleAddObligation = (e: React.FormEvent) => {
    e.preventDefault();
    const targetPropId = selectedPropertyId || properties[0]?.id;
    const numericAmt = Number(obAmount);
    if (!obTitle.trim() || !numericAmt || numericAmt <= 0) {
      showToast('Completa el concepto y un valor válido.');
      return;
    }

    const newOb = {
      id: `ob-${Date.now()}`,
      title: obTitle.trim(),
      kind: obKind,
      category: obCategory,
      amount: numericAmt,
      dueDay: Math.min(31, Math.max(1, Number(obDueDay) || 15)),
      recurrence: obRecurrence,
      lastPaidMonth: ''
    };

    setProperties((prev) =>
      prev.map((prop) =>
        prop.id === targetPropId
          ? { ...prop, obligations: [...(prop.obligations || []), newOb] }
          : prop
      )
    );

    setObTitle('');
    setObAmount('');
    setObDueDay('15');
    setObRecurrence('monthly');
    setIsObligationModalOpen(false);
    showToast(
      obRecurrence === 'monthly'
        ? 'Obligación mensual agregada. Recordará cada mes según su día límite.'
        : 'Servicio variable agregado (disponible sin bloqueo mensual).'
    );
  };

  const openPayObligationModal = (propId: string, ob: any) => {
    const defaultAmt = Number(ob.amount) || 0;
    setPayingObligationItem({ propId, ob });
    setPayObligationDate(getTodayISO());
    setPayObligationAmount(String(defaultAmt));
    setPayObligationPaidBy('user');
    setPayObligationUserAmt(String(Math.round(defaultAmt / 2)));
    setPayObligationCapitalPart('0');
  };

  const confirmPayObligation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingObligationItem) return;
    const { propId, ob } = payingObligationItem;
    const finalAmt = Math.max(0, Number(payObligationAmount) || Number(ob.amount) || 0);
    const chosenDate = payObligationDate || getTodayISO();
    const chosenMonthKey = chosenDate.slice(0, 7);
    const capVal = Math.max(0, Number(payObligationCapitalPart) || 0);
    const uShare =
      payObligationPaidBy === 'both'
        ? payObligationUserAmt !== ''
          ? Math.max(0, Math.min(finalAmt, Number(payObligationUserAmt) || 0))
          : Math.round(finalAmt / 2)
        : payObligationPaidBy === 'user'
        ? finalAmt
        : 0;

    const txRecord = {
      id: `tx-ob-${Date.now()}`,
      type: ob.kind === 'income' ? 'income' : 'expense',
      category: ob.category || (ob.kind === 'income' ? 'Canon de Arrendamiento' : 'Administración'),
      amount: finalAmt,
      date: chosenDate,
      description: `${ob.title} (${formatDateReadable(chosenDate)})`,
      paidBy: payObligationPaidBy,
      userPaidAmount: uShare,
      capitalPart: capVal,
      receiptName: ''
    };

    setProperties((prev) =>
      prev.map((prop) => {
        if (prop.id !== propId) return prop;
        const updatedTxs = [...(prop.transactions || []), txRecord].sort((a: any, b: any) =>
          String(b.date).localeCompare(String(a.date))
        );
        const updatedObs = (prop.obligations || []).map((item: any) => {
          if (item.id !== ob.id) return item;
          if (item.recurrence === 'variable') return item;
          return { ...item, lastPaidMonth: chosenMonthKey };
        });

        return {
          ...prop,
          transactions: updatedTxs,
          obligations: updatedObs
        };
      })
    );

    setPayingObligationItem(null);
    showToast(`Registrado con fecha ${formatDateReadable(chosenDate)}.`);
  };

  // ==========================================================================
  // CREAR NUEVA PROPIEDAD Y PASAR OBRA GRIS A ARRIENDO
  // ==========================================================================

  const handleCreateProperty = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPropName.trim()) return;

    const id = `prop-${Date.now()}`;
    const rentNum = Number(newPropRent) || 1500000;
    const baseProp: any = {
      id,
      name: newPropName.trim(),
      type: newPropType,
      address: newPropAddress.trim() || 'Dirección por definir',
      monthlyRentExpected: newPropType === 'rental' ? rentNum : 0,
      transactions: [],
      obligations:
        newPropType === 'rental'
          ? [
              {
                id: `ob-${Date.now()}-1`,
                title: 'Cobro Canon de Arriendo Mensual',
                kind: 'income',
                category: 'Canon de Arrendamiento',
                amount: rentNum,
                dueDay: 5,
                recurrence: 'monthly',
                lastPaidMonth: ''
              },
              {
                id: `ob-${Date.now()}-2`,
                title: 'Pago Administración Mensual',
                kind: 'expense',
                category: 'Administración',
                amount: 180000,
                dueDay: 10,
                recurrence: 'monthly',
                lastPaidMonth: ''
              }
            ]
          : newPropType === 'farm'
          ? [
              {
                id: `ob-${Date.now()}-f1`,
                title: 'Salario Mayordomo',
                kind: 'expense',
                category: 'Salario Mayordomo',
                amount: 900000,
                dueDay: 28,
                recurrence: 'monthly',
                lastPaidMonth: ''
              },
              {
                id: `ob-${Date.now()}-f2`,
                title: 'Servicio de Aseo / Piscina (Variable)',
                kind: 'expense',
                category: 'Aseo, Piscina y Jardín',
                amount: 150000,
                dueDay: 15,
                recurrence: 'variable',
                lastPaidMonth: ''
              }
            ]
          : [],
      ...(newPropType === 'farm' ? { reservations: [] } : {}),
      ...(newPropType === 'construction'
        ? {
            aptPrice: 213500000,
            mortgageInitial: 170000000,
            cesantiasUser: 7400000,
            userInitial: 0,
            uncleInitial: 0,
            deedsAmount: 0,
            remodelEstimated: 40000000,
            annualEffectiveRate: 11.8,
            monthlyNominalRate: 0.93,
            rateMode: 'EA',
            termMonths: 180,
            lifeInsuranceMonthly: 85000,
            initialValuesLoaded: true,
            contributions: []
          }
        : {})
    };

    setProperties((prev) => [...prev, baseProp]);
    setNewPropName('');
    setNewPropAddress('');
    setIsAddPropModalOpen(false);
    setSelectedPropertyId(id);
    setActiveTab('overview');
    showToast(`Propiedad "${baseProp.name}" creada.`);
  };

  const handleConvertConstructionToRental = (propId: string) => {
    setProperties((prev) =>
      prev.map((prop) => {
        if (prop.id !== propId) return prop;
        return {
          ...prop,
          type: 'rental',
          monthlyRentExpected: prop.monthlyRentExpected || 1900000,
          obligations: [
            ...(prop.obligations || []),
            {
              id: `ob-conv-${Date.now()}`,
              title: 'Cobro Canon de Arriendo Mensual',
              kind: 'income',
              category: 'Canon de Arrendamiento',
              amount: prop.monthlyRentExpected || 1900000,
              dueDay: 5,
              recurrence: 'monthly',
              lastPaidMonth: ''
            }
          ]
        };
      })
    );
    showToast('Propiedad actualizada a estado En Arriendo conservando su historial.');
  };

  // ==========================================================================
  // EXPORTAR RESPALDO CSV (EXCEL) Y JSON
  // ==========================================================================

  const handleExportCSV = () => {
    const rows = [
      [
        'Propiedad',
        'Tipo Propiedad',
        'Fecha',
        'Tipo Movimiento',
        'Categoria',
        'Descripcion',
        'Valor COP'
      ]
    ];
    for (const prop of properties) {
      for (const tx of prop.transactions || []) {
        rows.push([
          prop.name,
          prop.type,
          tx.date,
          tx.type === 'income' ? 'Ingreso' : 'Gasto',
          tx.category,
          (tx.description || '').replace(/,/g, ';'),
          tx.amount
        ]);
      }
    }
    const csvContent = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `respaldo_propiedades_${getTodayISO()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Respaldo CSV descargado.');
  };

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(properties, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `respaldo_completo_${getTodayISO()}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Respaldo JSON descargado.');
  };

  // ==========================================================================
  // RENDERIZADO PRINCIPAL
  // ==========================================================================

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 pb-14">
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-xs sm:text-sm font-medium px-4 py-3 rounded-xl shadow-lg flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {selectedProperty ? (
              <button
                type="button"
                onClick={() => {
                  setSelectedPropertyId(null);
                  setActiveTab('overview');
                }}
                className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-700 hover:text-slate-950 bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-xl transition"
              >
                <ChevronLeft className="w-4 h-4" />
                Todas las propiedades
              </button>
            ) : (
              <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center">
                <Wallet className="w-5 h-5" />
              </div>
            )}

            <div>
              <h1 className="text-base sm:text-lg font-extrabold text-slate-900 leading-tight">
                {selectedProperty ? selectedProperty.name : 'Control Individual de Propiedades'}
              </h1>
              <p className="text-[11px] sm:text-xs text-slate-500">
                {selectedProperty
                  ? selectedProperty.address
                  : 'Saldos independientes por inmueble • Formato COP'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => openNewTxModal(selectedProperty?.id || null, 'expense')}
              className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold px-3.5 py-2 rounded-xl transition"
            >
              <Plus className="w-4 h-4" />
              Registrar Movimiento
            </button>

            {!selectedProperty && (
              <button
                type="button"
                onClick={() => setIsAddPropModalOpen(true)}
                className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold px-3.5 py-2 rounded-xl transition"
              >
                <Plus className="w-4 h-4" />
                Nueva Propiedad
              </button>
            )}

            <button
              type="button"
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold px-3 py-2 rounded-xl transition"
              title="Descargar Excel / CSV"
            >
              <Download className="w-3.5 h-3.5" />
              CSV
            </button>

            <button
              type="button"
              onClick={handleExportJSON}
              className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold px-3 py-2 rounded-xl transition"
              title="Descargar respaldo JSON"
            >
              <Download className="w-3.5 h-3.5" />
              Respaldo
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {!selectedProperty ? (
          <>
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                  Saldo Independiente por Propiedad
                </h2>
                <span className="text-xs text-slate-500">
                  Haz clic en cualquier propiedad para abrir su detalle
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {properties.map((prop) => {
                  const metrics = getPropertyMetrics(prop);
                  const IconComp =
                    prop.type === 'farm'
                      ? Trees
                      : prop.type === 'construction'
                      ? Building2
                      : Home;

                  const badgeStyle =
                    prop.type === 'farm'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : prop.type === 'construction'
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-blue-50 text-blue-700 border-blue-200';

                  const badgeLabel =
                    prop.type === 'farm'
                      ? 'Finca / Reservas'
                      : prop.type === 'construction'
                      ? 'Obra Gris / Crédito'
                      : 'Arriendo Mensual';

                  return (
                    <div
                      key={prop.id}
                      onClick={() => {
                        setSelectedPropertyId(prop.id);
                        setActiveTab('overview');
                      }}
                      className="bg-white rounded-2xl p-5 border border-slate-200 hover:border-slate-400 hover:shadow-md transition cursor-pointer flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center shrink-0">
                              <IconComp className="w-5 h-5" />
                            </div>
                            <div>
                              <h3 className="font-bold text-slate-900 text-base leading-snug">
                                {prop.name}
                              </h3>
                              <p className="text-xs text-slate-500 line-clamp-1">{prop.address}</p>
                            </div>
                          </div>
                          <span
                            className={`text-[11px] font-bold px-2.5 py-1 rounded-full border shrink-0 ${badgeStyle}`}
                          >
                            {badgeLabel}
                          </span>
                        </div>

                        <div className="pt-2 border-t border-slate-100">
                          <span className="text-[11px] font-semibold uppercase text-slate-500 block">
                            Saldo Neto de esta Propiedad
                          </span>
                          <span
                            className={`text-2xl font-extrabold tracking-tight ${
                              metrics.netBalance >= 0 ? 'text-slate-950' : 'text-rose-600'
                            }`}
                          >
                            {formatCOP(metrics.netBalance)}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                          <div className="bg-emerald-50/70 rounded-xl p-2.5 border border-emerald-100">
                            <span className="text-emerald-700 block font-medium">Ingresos</span>
                            <strong className="text-emerald-900">
                              {formatCOP(metrics.totalIncome)}
                            </strong>
                          </div>
                          <div className="bg-rose-50/70 rounded-xl p-2.5 border border-rose-100">
                            <span className="text-rose-700 block font-medium">Gastos</span>
                            <strong className="text-rose-900">
                              {formatCOP(metrics.totalExpense)}
                            </strong>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                        <div className="flex items-center gap-2">
                          {metrics.pendingObligations.length > 0 && (
                            <span className="bg-amber-100 text-amber-900 font-bold px-2 py-0.5 rounded-md">
                              {metrics.pendingObligations.length} pendiente(s) mes
                            </span>
                          )}
                          {metrics.pendingReservationsBalance > 0 && (
                            <span className="bg-indigo-100 text-indigo-900 font-bold px-2 py-0.5 rounded-md">
                              Saldo reserva: {formatCOP(metrics.pendingReservationsBalance)}
                            </span>
                          )}
                          {metrics.pendingObligations.length === 0 &&
                            metrics.pendingReservationsBalance === 0 && (
                              <span className="text-emerald-700 font-semibold">
                                Al día este mes
                              </span>
                            )}
                        </div>
                        <span className="font-bold text-slate-700 flex items-center gap-0.5">
                          Abrir <ChevronRight className="w-4 h-4" />
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="bg-white rounded-2xl p-5 border border-slate-200 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <BellRing className="w-4 h-4 text-amber-600" />
                    Pagos Fijos y Cobros Pendientes del Mes
                  </h2>
                  <span className="text-xs font-bold bg-amber-100 text-amber-900 px-2.5 py-1 rounded-full">
                    {allPendingObligations.length} pendiente(s)
                  </span>
                </div>

                {allPendingObligations.length === 0 ? (
                  <p className="text-sm text-slate-500 py-4 text-center">
                    No tienes pagos fijos ni cobros mensuales pendientes por registrar este mes.
                  </p>
                ) : (
                  <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                    {allPendingObligations.map((ob) => (
                      <div
                        key={`${ob.propertyId}-${ob.id}`}
                        className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded ${
                                ob.kind === 'income'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-rose-100 text-rose-800'
                              }`}
                            >
                              {ob.kind === 'income' ? 'Por Cobrar' : 'Por Pagar'}
                            </span>
                            <span className="text-xs font-bold text-slate-500">
                              {ob.propertyName} • Día {ob.dueDay}
                            </span>
                          </div>
                          <p className="text-sm font-bold text-slate-900 mt-1">{ob.title}</p>
                          <p className="text-xs font-semibold text-slate-700">
                            Valor estimado: {formatCOP(ob.amount)}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => openPayObligationModal(ob.propertyId, ob)}
                          className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shrink-0 transition"
                        >
                          {ob.kind === 'income' ? 'Registrar Cobro' : 'Pagar Mes'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-200 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-indigo-600" />
                    Saldos Pendientes de Reservas (Finca)
                  </h2>
                  <span className="text-xs font-bold bg-indigo-100 text-indigo-900 px-2.5 py-1 rounded-full">
                    {allPendingReservations.length} saldo(s)
                  </span>
                </div>

                {allPendingReservations.length === 0 ? (
                  <p className="text-sm text-slate-500 py-4 text-center">
                    Todas las reservas registradas están al día en pagos.
                  </p>
                ) : (
                  <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                    {allPendingReservations.map((res) => (
                      <div
                        key={res.id}
                        className="p-3.5 rounded-xl border border-indigo-100 bg-indigo-50/40 flex items-center justify-between gap-3"
                      >
                        <div>
                          <p className="text-xs font-bold text-indigo-700">{res.propertyName}</p>
                          <p className="text-sm font-bold text-slate-900">
                            {res.guestName} ({res.guestsCount} pers.)
                          </p>
                          <p className="text-xs text-slate-600">
                            {formatDateReadable(res.checkIn)} al {formatDateReadable(res.checkOut)}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="text-[11px] text-slate-500 block">Saldo pendiente</span>
                          <strong className="text-sm font-extrabold text-indigo-900">
                            {formatCOP(res.balanceDue)}
                          </strong>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </>
        ) : (
          <PropertyDetailView
            property={selectedProperty}
            metrics={getPropertyMetrics(selectedProperty)}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            onOpenNewTx={(type) => openNewTxModal(selectedProperty.id, type)}
            onEditTx={(tx) => openEditTxModal(selectedProperty.id, tx)}
            onDeleteTx={(txId) => handleDeleteTx(selectedProperty.id, txId)}
            onOpenNewObligation={() => setIsObligationModalOpen(true)}
            onPayObligation={(ob) => openPayObligationModal(selectedProperty.id, ob)}
            onOpenHistoryModal={() => setIsHistoryModalOpen(true)}
            onUpdateProperty={(updater: (p: any) => any) =>
              setProperties((prev) =>
                prev.map((p) => (p.id === selectedProperty.id ? updater(p) : p))
              )
            }
            onConvertConstructionToRental={() =>
              handleConvertConstructionToRental(selectedProperty.id)
            }
            showToast={showToast}
          />
        )}
      </main>

      {isTxModalOpen && (
        <div className="fixed inset-0 z-40 bg-slate-950/50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 border border-slate-200 shadow-xl space-y-4 my-8">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900">
                {editingTxId ? 'Editar Movimiento' : 'Registrar Movimiento'}
              </h3>
              <button
                type="button"
                onClick={() => setIsTxModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-indigo-50/70 border border-indigo-200 rounded-xl p-3.5 flex items-center justify-between gap-3">
              <div className="text-xs text-indigo-950">
                <p className="font-bold flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  Escanear Factura o Comprobante (Foto o PDF)
                </p>
                <p className="text-indigo-800 mt-0.5">
                  {isScanningReceipt
                    ? 'Leyendo datos del soporte...'
                    : txReceiptName
                    ? `Soporte adjunto: ${txReceiptName}`
                    : 'Sube una foto o PDF para autocompletar valor, fecha y categoría.'}
                </p>
              </div>
              <input
                ref={receiptInputRef}
                type="file"
                accept="image/*,application/pdf"
                onChange={handleReceiptUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => receiptInputRef.current?.click()}
                className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shrink-0 flex items-center gap-1.5"
              >
                <Upload className="w-3.5 h-3.5" />
                Subir soporte
              </button>
            </div>

            <form onSubmit={handleRequestSaveTx} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Propiedad</label>
                  <select
                    value={txPropId}
                    onChange={(e) => setTxPropId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    {properties.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Tipo de Movimiento
                  </label>
                  <select
                    value={txType}
                    onChange={(e) => {
                      const nextType = e.target.value as 'expense' | 'income';
                      setTxType(nextType);
                      setTxCategory(
                        nextType === 'income' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0]
                      );
                    }}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value="expense">Gasto / Salida</option>
                    <option value="income">Ingreso / Cobro</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Categoría</label>
                  <select
                    value={txCategory}
                    onChange={(e) => setTxCategory(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    {(txType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Fecha del Movimiento
                  </label>
                  <input
                    type="date"
                    value={txDate}
                    onChange={(e) => setTxDate(e.target.value)}
                    required
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Valor en Pesos (COP)
                </label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  placeholder="Ej. 1500000"
                  value={txAmount}
                  onChange={(e) => setTxAmount(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold"
                />
              </div>

              {properties.find((p) => p.id === txPropId)?.type === 'construction' &&
                txType === 'expense' && (
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-3">
                    <p className="text-xs font-bold text-slate-800">
                      Aporte y Capitalización (Tú vs. Tu Tío)
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                          Quién realiza el pago
                        </label>
                        <select
                          value={txPaidBy}
                          onChange={(e) => {
                            const nextPaidBy = e.target.value as 'user' | 'uncle' | 'both';
                            setTxPaidBy(nextPaidBy);
                            if (nextPaidBy === 'both' && !txUserPaidAmount && txAmount) {
                              setTxUserPaidAmount(String(Math.round(Number(txAmount) / 2)));
                            }
                          }}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white font-semibold"
                        >
                          <option value="user">Solo Yo</option>
                          <option value="uncle">Solo Mi Tío</option>
                          <option value="both">Entre los dos</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                          Parte que va a Capital (COP)
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={txCapitalPart}
                          onChange={(e) => setTxCapitalPart(e.target.value)}
                          placeholder="0 si es interés/gasto"
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white font-semibold"
                        />
                      </div>
                    </div>

                    {txPaidBy === 'both' && (
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                            Tu aporte en este pago
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={txUserPaidAmount}
                            onChange={(e) => setTxUserPaidAmount(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white font-semibold"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-emerald-800 uppercase mb-1">
                            Aporte de tu tío
                          </label>
                          <input
                            type="text"
                            readOnly
                            value={formatCOP(
                              Math.max(
                                0,
                                (Number(txAmount) || 0) -
                                  (txUserPaidAmount !== ''
                                    ? Number(txUserPaidAmount) || 0
                                    : Math.round((Number(txAmount) || 0) / 2))
                              )
                            )}
                            className="w-full px-3 py-2 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-900 text-xs font-bold"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Descripción</label>
                <input
                  type="text"
                  placeholder="Ej. Pago administración mes actual"
                  value={txDescription}
                  onChange={(e) => setTxDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsTxModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
                >
                  Continuar a Confirmación
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {confirmModalData && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-slate-200 shadow-2xl space-y-4">
            <h3 className="text-base font-extrabold text-slate-900">{confirmModalData.title}</h3>
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-1.5 text-xs sm:text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Propiedad:</span>
                <strong className="text-slate-900">{confirmModalData.propertyName}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Tipo:</span>
                <strong className="text-slate-900">
                  {confirmModalData.payload.type === 'income' ? 'Ingreso' : 'Gasto'}
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Categoría:</span>
                <strong className="text-slate-900">{confirmModalData.payload.category}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Fecha:</span>
                <strong className="text-slate-900">
                  {formatDateReadable(confirmModalData.payload.date)}
                </strong>
              </div>
              <div className="flex justify-between pt-1 border-t border-slate-200">
                <span className="text-slate-600 font-semibold">Valor:</span>
                <strong className="text-base text-slate-950">
                  {formatCOP(confirmModalData.payload.amount)}
                </strong>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmModalData(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
              >
                Volver a editar
              </button>
              <button
                type="button"
                onClick={commitConfirmedTx}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                Sí, guardar movimiento
              </button>
            </div>
          </div>
        </div>
      )}

      {payingObligationItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-slate-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">
                {payingObligationItem.ob.kind === 'income'
                  ? 'Registrar Cobro'
                  : 'Registrar Pago de Obligación'}
              </h3>
              <button
                type="button"
                onClick={() => setPayingObligationItem(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={confirmPayObligation} className="space-y-3">
              <p className="text-xs font-bold text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-200">
                {payingObligationItem.ob.title}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Fecha real del pago/cobro
                  </label>
                  <input
                    type="date"
                    value={payObligationDate}
                    onChange={(e) => setPayObligationDate(e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Valor (COP)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={payObligationAmount}
                    onChange={(e) => setPayObligationAmount(e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold"
                  />
                </div>
              </div>

              {properties.find((p) => p.id === payingObligationItem.propId)?.type ===
                'construction' &&
                payingObligationItem.ob.kind !== 'income' && (
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2.5">
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                          Quién paga
                        </label>
                        <select
                          value={payObligationPaidBy}
                          onChange={(e) => setPayObligationPaidBy(e.target.value)}
                          className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs bg-white font-semibold"
                        >
                          <option value="user">Solo Yo</option>
                          <option value="uncle">Solo Mi Tío</option>
                          <option value="both">Entre los dos</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                          Abono a Capital
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={payObligationCapitalPart}
                          onChange={(e) => setPayObligationCapitalPart(e.target.value)}
                          className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs bg-white font-semibold"
                        />
                      </div>
                    </div>

                    {payObligationPaidBy === 'both' && (
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                          Tu aporte en esta cuota (COP)
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={payObligationUserAmt}
                          onChange={(e) => setPayObligationUserAmt(e.target.value)}
                          className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs bg-white font-semibold"
                        />
                      </div>
                    )}
                  </div>
                )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPayingObligationItem(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
                >
                  Confirmar Pago
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isObligationModalOpen && (
        <div className="fixed inset-0 z-40 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-slate-200 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">
                Agregar Pago Fijo o Servicio
              </h3>
              <button
                type="button"
                onClick={() => setIsObligationModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddObligation} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Concepto</label>
                <input
                  type="text"
                  placeholder="Ej. Servicio de aseo / piscina"
                  value={obTitle}
                  onChange={(e) => setObTitle(e.target.value)}
                  required
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Tipo</label>
                  <select
                    value={obKind}
                    onChange={(e) => setObKind(e.target.value as 'expense' | 'income')}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value="expense">Pago / Gasto</option>
                    <option value="income">Cobro / Ingreso</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Recurrencia
                  </label>
                  <select
                    value={obRecurrence}
                    onChange={(e) => setObRecurrence(e.target.value as 'monthly' | 'variable')}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value="monthly">Mensual (Recordatorio cada mes)</option>
                    <option value="variable">Variable (Sin bloqueo mensual)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Categoría</label>
                  <select
                    value={obCategory}
                    onChange={(e) => setObCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    {(obKind === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Día límite (1-31)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    value={obDueDay}
                    onChange={(e) => setObDueDay(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Valor Estimado (COP)
                </label>
                <input
                  type="number"
                  min="1"
                  value={obAmount}
                  onChange={(e) => setObAmount(e.target.value)}
                  required
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-bold"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsObligationModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isAddPropModalOpen && (
        <div className="fixed inset-0 z-40 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-slate-200 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">Agregar Nueva Propiedad</h3>
              <button
                type="button"
                onClick={() => setIsAddPropModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateProperty} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Nombre de la Propiedad
                </label>
                <input
                  type="text"
                  placeholder="Ej. Apartamento Sabaneta"
                  value={newPropName}
                  onChange={(e) => setNewPropName(e.target.value)}
                  required
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Tipo de Manejo
                </label>
                <select
                  value={newPropType}
                  onChange={(e) =>
                    setNewPropType(e.target.value as 'rental' | 'farm' | 'construction')
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  <option value="rental">Arriendo Mensual (Casa / Apto)</option>
                  <option value="farm">Finca / Reservas y Gastos Operativos</option>
                  <option value="construction">Obra Gris / Crédito Hipotecario</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Dirección</label>
                <input
                  type="text"
                  placeholder="Ej. Calle 45 # 12-30"
                  value={newPropAddress}
                  onChange={(e) => setNewPropAddress(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              {newPropType === 'rental' && (
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Canon Mensual Estimado (COP)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={newPropRent}
                    onChange={(e) => setNewPropRent(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-bold"
                  />
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddPropModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold"
                >
                  Crear Propiedad
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isHistoryModalOpen && selectedProperty && (
        <div className="fixed inset-0 z-40 bg-slate-950/50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 border border-slate-200 shadow-2xl space-y-5 my-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  Desglose de Gastos Históricos — {selectedProperty.name}
                </h3>
                <p className="text-xs text-slate-500">
                  Revisa hacia dónde ha ido el dinero agrupado por concepto o por fecha.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsHistoryModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setHistoryGroupMode('category')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                  historyGroupMode === 'category'
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Agrupar por Concepto / Categoría
              </button>
              <button
                type="button"
                onClick={() => setHistoryGroupMode('date')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                  historyGroupMode === 'date'
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Agrupar por Fecha
              </button>
            </div>

            <ExpenseBreakdownList
              transactions={selectedProperty.transactions || []}
              mode={historyGroupMode}
            />
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// SUBCOMPONENTE: DESGLOSE DE GASTOS HISTÓRICOS
// ============================================================================

function ExpenseBreakdownList({
  transactions,
  mode
}: {
  transactions: any[];
  mode: 'category' | 'date';
}) {
  const expenses = useMemo(
    () => (transactions || []).filter((t) => t.type === 'expense'),
    [transactions]
  );

  const grouped = useMemo(() => {
    const map = new Map<string, { key: string; total: number; items: any[] }>();
    for (const tx of expenses) {
      const key = mode === 'date' ? tx.date || 'Sin fecha' : tx.category || 'Otro Gasto';
      const prev = map.get(key) || { key, total: 0, items: [] };
      prev.total += Number(tx.amount) || 0;
      prev.items.push(tx);
      map.set(key, prev);
    }
    const arr = Array.from(map.values());
    if (mode === 'date') {
      arr.sort((a, b) => String(b.key).localeCompare(String(a.key)));
    } else {
      arr.sort((a, b) => b.total - a.total);
    }
    return arr;
  }, [expenses, mode]);

  if (grouped.length === 0) {
    return (
      <p className="text-sm text-slate-500 text-center py-6">
        No hay gastos registrados en esta propiedad todavía.
      </p>
    );
  }

  return (
    <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
      {grouped.map((group) => (
        <div key={group.key} className="border border-slate-200 rounded-xl p-4 bg-slate-50/50">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200">
            <span className="font-bold text-sm text-slate-900">
              {mode === 'date' ? formatDateReadable(group.key) : group.key}
            </span>
            <span className="font-extrabold text-sm text-rose-700">
              {formatCOP(group.total)}
            </span>
          </div>
          <div className="mt-2 space-y-1.5">
            {group.items.map((item) => (
              <div key={item.id} className="flex items-center justify-between text-xs text-slate-700">
                <span>
                  {mode === 'date' ? `${item.category} — ` : `${formatDateReadable(item.date)} — `}
                  {item.description}
                </span>
                <span className="font-semibold">{formatCOP(item.amount)}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ============================================================================
// SUBCOMPONENTE: VISTA DETALLADA DE UNA PROPIEDAD
// ============================================================================

function PropertyDetailView({
  property,
  metrics,
  activeTab,
  setActiveTab,
  onOpenNewTx,
  onEditTx,
  onDeleteTx,
  onOpenNewObligation,
  onPayObligation,
  onOpenHistoryModal,
  onUpdateProperty,
  onConvertConstructionToRental,
  showToast
}: any) {
  const sortedTransactions = useMemo(() => {
    const list = [...(property.transactions || [])];
    list.sort((a: any, b: any) => String(b.date).localeCompare(String(a.date)));
    return list;
  }, [property.transactions]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200">
          <span className="text-xs font-bold uppercase text-slate-500 block">
            Saldo Disponible Propiedad
          </span>
          <strong
            className={`text-2xl font-extrabold mt-1 block ${
              metrics.netBalance >= 0 ? 'text-slate-950' : 'text-rose-600'
            }`}
          >
            {formatCOP(metrics.netBalance)}
          </strong>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200">
          <span className="text-xs font-bold uppercase text-emerald-700 block">
            Ingresos Acumulados
          </span>
          <strong className="text-2xl font-extrabold text-emerald-800 mt-1 block">
            {formatCOP(metrics.totalIncome)}
          </strong>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200">
          <span className="text-xs font-bold uppercase text-rose-700 block">
            Gastos Acumulados
          </span>
          <div className="flex items-baseline justify-between gap-2 mt-1">
            <strong className="text-2xl font-extrabold text-rose-800">
              {formatCOP(metrics.totalExpense)}
            </strong>
            <button
              type="button"
              onClick={onOpenHistoryModal}
              className="text-xs font-bold text-indigo-600 hover:underline flex items-center gap-1"
            >
              <Eye className="w-3.5 h-3.5" />
              Ver desglose
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${
            activeTab === 'overview'
              ? 'bg-slate-900 text-white'
              : 'bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          Pagos Fijos y Control
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('movements')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${
            activeTab === 'movements'
              ? 'bg-slate-900 text-white'
              : 'bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          Movimientos ({sortedTransactions.length})
        </button>

        {property.type === 'farm' && (
          <button
            type="button"
            onClick={() => setActiveTab('special')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${
              activeTab === 'special'
                ? 'bg-emerald-700 text-white'
                : 'bg-white text-emerald-800 hover:bg-emerald-50'
            }`}
          >
            Calendario y Reservas Finca
          </button>
        )}

        {property.type === 'construction' && (
          <button
            type="button"
            onClick={() => setActiveTab('special')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${
              activeTab === 'special'
                ? 'bg-indigo-700 text-white'
                : 'bg-white text-indigo-800 hover:bg-indigo-50'
            }`}
          >
            Crédito Hipotecario, Amortización y 50/50
          </button>
        )}
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-5">
          <div className="bg-white rounded-2xl p-5 border border-slate-200 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Obligaciones Mensuales y Servicios Variables
                </h3>
                <p className="text-xs text-slate-500">
                  Los pagos mensuales se reactivan cada mes según la fecha; los servicios variables
                  (como aseo/piscina en finca) pueden pagarse cuando lo necesites sin bloquearse.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenNewTx('income')}
                  className="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold"
                >
                  + Ingreso
                </button>
                <button
                  type="button"
                  onClick={() => onOpenNewTx('expense')}
                  className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 text-xs font-bold"
                >
                  + Gasto
                </button>
                <button
                  type="button"
                  onClick={onOpenNewObligation}
                  className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Agregar Pago / Servicio
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              {(property.obligations || []).map((ob: any) => {
                const currentMonth = getCurrentMonthKey();
                const isPaidThisMonth =
                  ob.recurrence !== 'variable' && ob.lastPaidMonth === currentMonth;

                return (
                  <div
                    key={ob.id}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded ${
                            ob.recurrence === 'variable'
                              ? 'bg-purple-100 text-purple-800'
                              : 'bg-slate-200 text-slate-800'
                          }`}
                        >
                          {ob.recurrence === 'variable'
                            ? 'Variable / Sin bloqueo'
                            : `Mensual • Día ${ob.dueDay}`}
                        </span>
                        <span className="text-xs text-slate-500 font-semibold">{ob.category}</span>
                      </div>
                      <p className="text-sm font-bold text-slate-900 mt-1">{ob.title}</p>
                      <p className="text-xs font-semibold text-slate-700">
                        Monto referencia: {formatCOP(ob.amount)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {isPaidThisMonth ? (
                        <span className="px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Pagado este mes
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onPayObligation(ob)}
                          className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition flex items-center gap-1.5"
                        >
                          {ob.recurrence === 'variable' ? (
                            <>
                              <Repeat className="w-3.5 h-3.5" />
                              Pagar Servicio
                            </>
                          ) : ob.kind === 'income' ? (
                            'Registrar Cobro'
                          ) : (
                            'Pagar Mes'
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'movements' && (
        <div className="bg-white rounded-2xl p-5 border border-slate-200 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Movimientos Ordenados por Fecha
              </h3>
              <p className="text-xs text-slate-500">
                Se ordenan automáticamente según la fecha asignada a cada movimiento.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenHistoryModal}
              className="px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center gap-1.5"
            >
              <PieChart className="w-4 h-4" />
              Gastos Históricos (Concepto / Fecha)
            </button>
          </div>

          {sortedTransactions.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-6">
              Aún no hay movimientos registrados en esta propiedad.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {sortedTransactions.map((tx: any) => (
                <div
                  key={tx.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-extrabold text-slate-800 bg-slate-100 px-2.5 py-0.5 rounded-md">
                        {formatDateReadable(tx.date)}
                      </span>
                      <span className="text-xs font-bold text-indigo-700">{tx.category}</span>
                      {tx.paidBy === 'both' && (
                        <span className="text-[11px] font-bold bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded">
                          Pagado entre 2 (Tú: {formatCOP(tx.userPaidAmount)})
                        </span>
                      )}
                      {tx.paidBy === 'uncle' && (
                        <span className="text-[11px] font-bold bg-amber-50 text-amber-800 px-2 py-0.5 rounded">
                          Pagó tu Tío
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-slate-900">{tx.description}</p>
                    {tx.receiptName && (
                      <p className="text-[11px] text-slate-500">Soporte: {tx.receiptName}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-center">
                    <span
                      className={`text-sm sm:text-base font-extrabold ${
                        tx.type === 'income' ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {tx.type === 'income' ? '+' : '-'} {formatCOP(tx.amount)}
                    </span>

                    <button
                      type="button"
                      onClick={() => onEditTx(tx)}
                      className="p-2 rounded-lg hover:bg-slate-100 text-slate-600"
                      title="Editar movimiento"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteTx(tx.id)}
                      className="p-2 rounded-lg hover:bg-rose-50 text-rose-600"
                      title="Eliminar movimiento"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'special' && property.type === 'farm' && (
        <FarmReservationsModule
          property={property}
          onUpdateProperty={onUpdateProperty}
          showToast={showToast}
        />
      )}

      {activeTab === 'special' && property.type === 'construction' && (
        <ConstructionMortgageModule
          property={property}
          onUpdateProperty={onUpdateProperty}
          onConvertToRental={onConvertConstructionToRental}
          showToast={showToast}
        />
      )}
    </div>
  );
}

// ============================================================================
// MÓDULO ESPECIAL: RESERVAS Y CALENDARIO DE LA FINCA
// ============================================================================

function FarmReservationsModule({ property, onUpdateProperty, showToast }: any) {
  const reservations: any[] = property.reservations || [];
  const todayStr = getTodayISO();
  const [calYear, setCalYear] = useState(() => Number(todayStr.slice(0, 4)));
  const [calMonth, setCalMonth] = useState(() => Number(todayStr.slice(5, 7)) - 1);

  const [guestName, setGuestName] = useState('');
  const [guestsCount, setGuestsCount] = useState('6');
  const [checkIn, setCheckIn] = useState(todayStr);
  const [checkOut, setCheckOut] = useState(todayStr);
  const [totalAmount, setTotalAmount] = useState('');
  const [paidAmount, setPaidAmount] = useState('');
  const [notes, setNotes] = useState('');

  const [selectedReservationId, setSelectedReservationId] = useState<string | null>(null);
  const [editGuestName, setEditGuestName] = useState('');
  const [editGuestsCount, setEditGuestsCount] = useState('1');
  const [editCheckIn, setEditCheckIn] = useState('');
  const [editCheckOut, setEditCheckOut] = useState('');
  const [editTotalAmount, setEditTotalAmount] = useState('0');
  const [editPaidAmount, setEditPaidAmount] = useState('0');
  const [editNotes, setEditNotes] = useState('');
  const [newPaymentAmount, setNewPaymentAmount] = useState('');
  const [newPaymentDate, setNewPaymentDate] = useState(getTodayISO());
  const [isScanningPayment, setIsScanningPayment] = useState(false);
  const paymentReceiptRef = useRef<HTMLInputElement | null>(null);

  const selectedReservation = useMemo(
    () => reservations.find((r) => r.id === selectedReservationId) || null,
    [reservations, selectedReservationId]
  );

  const nextUpcomingReservation = useMemo(() => {
    const upcoming = [...reservations]
      .filter((r) => String(r.checkOut) >= todayStr)
      .sort((a, b) => String(a.checkIn).localeCompare(String(b.checkIn)));
    return upcoming[0] || null;
  }, [reservations, todayStr]);

  const openReservationModal = (res: any) => {
    setSelectedReservationId(res.id);
    setEditGuestName(res.guestName || '');
    setEditGuestsCount(String(res.guestsCount || 1));
    setEditCheckIn(res.checkIn || todayStr);
    setEditCheckOut(res.checkOut || todayStr);
    setEditTotalAmount(String(res.totalAmount || 0));
    setEditPaidAmount(String(res.paidAmount || 0));
    setEditNotes(res.notes || '');
    const remaining = Math.max(0, (Number(res.totalAmount) || 0) - (Number(res.paidAmount) || 0));
    setNewPaymentAmount(remaining > 0 ? String(remaining) : '');
    setNewPaymentDate(getTodayISO());
  };

  const handleCreateReservation = (e: React.FormEvent) => {
    e.preventDefault();
    const tot = Number(totalAmount) || 0;
    const paid = Math.min(tot, Math.max(0, Number(paidAmount) || 0));
    if (!guestName.trim() || tot <= 0) {
      showToast('Ingresa el nombre del huésped y el valor total de la reserva.');
      return;
    }

    const newRes = {
      id: `res-${Date.now()}`,
      guestName: guestName.trim(),
      guestsCount: Math.max(1, Number(guestsCount) || 1),
      checkIn,
      checkOut: checkOut >= checkIn ? checkOut : checkIn,
      totalAmount: tot,
      paidAmount: paid,
      notes: notes.trim()
    };

    const incomeTx =
      paid > 0
        ? {
            id: `tx-res-${Date.now()}`,
            type: 'income',
            category: 'Reserva Finca',
            amount: paid,
            date: getTodayISO(),
            description: `Reserva finca (${newRes.guestName}) ${formatDateReadable(
              checkIn
            )} - ${formatDateReadable(checkOut)}`,
            receiptName: ''
          }
        : null;

    onUpdateProperty((prop: any) => ({
      ...prop,
      reservations: [...(prop.reservations || []), newRes],
      transactions: incomeTx
        ? [...(prop.transactions || []), incomeTx].sort((a: any, b: any) =>
            String(b.date).localeCompare(String(a.date))
          )
        : prop.transactions || []
    }));

    setGuestName('');
    setTotalAmount('');
    setPaidAmount('');
    setNotes('');
    showToast('Reserva registrada en la finca.');
  };

  const handleSaveReservationEdits = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReservation) return;
    const tot = Math.max(0, Number(editTotalAmount) || 0);
    const paid = Math.max(0, Number(editPaidAmount) || 0);

    onUpdateProperty((prop: any) => ({
      ...prop,
      reservations: (prop.reservations || []).map((r: any) =>
        r.id === selectedReservation.id
          ? {
              ...r,
              guestName: editGuestName.trim() || r.guestName,
              guestsCount: Math.max(1, Number(editGuestsCount) || 1),
              checkIn: editCheckIn || r.checkIn,
              checkOut: editCheckOut || r.checkOut,
              totalAmount: tot,
              paidAmount: paid,
              notes: editNotes
            }
          : r
      )
    }));

    showToast('Detalles de la reserva actualizados.');
  };

  const handleScanTransferReceipt = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsScanningPayment(true);
    try {
      const scanned = await analyzeReceiptWithAI(file);
      setNewPaymentAmount(String(scanned.amount));
      setNewPaymentDate(scanned.date);
      showToast('Comprobante de transferencia leído con IA.');
    } finally {
      setIsScanningPayment(false);
    }
  };

  const handleRegisterNewPayment = () => {
    if (!selectedReservation) return;
    const payVal = Number(newPaymentAmount) || 0;
    if (payVal <= 0) {
      showToast('Ingresa un valor de abono mayor a cero.');
      return;
    }

    const updatedPaid = (Number(selectedReservation.paidAmount) || 0) + payVal;
    const payDate = newPaymentDate || getTodayISO();

    const txEntry = {
      id: `tx-abono-${Date.now()}`,
      type: 'income',
      category: 'Saldo Reserva Finca',
      amount: payVal,
      date: payDate,
      description: `Abono reserva ${selectedReservation.guestName} (${formatDateReadable(payDate)})`,
      receiptName: ''
    };

    onUpdateProperty((prop: any) => ({
      ...prop,
      reservations: (prop.reservations || []).map((r: any) =>
        r.id === selectedReservation.id ? { ...r, paidAmount: updatedPaid } : r
      ),
      transactions: [...(prop.transactions || []), txEntry].sort((a: any, b: any) =>
        String(b.date).localeCompare(String(a.date))
      )
    }));

    setEditPaidAmount(String(updatedPaid));
    setNewPaymentAmount('');
    showToast(`Abono de ${formatCOP(payVal)} registrado.`);
  };

  const firstDayWeekday = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const monthLabel = new Date(calYear, calMonth, 1).toLocaleDateString('es-CO', {
    month: 'long',
    year: 'numeric'
  });

  const calendarCells = useMemo(() => {
    const cells: any[] = [];
    for (let i = 0; i < firstDayWeekday; i++) {
      cells.push({ empty: true, key: `empty-${i}` });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(d).padStart(
        2,
        '0'
      )}`;
      const matching = reservations.filter((r) => iso >= r.checkIn && iso <= r.checkOut);
      cells.push({ empty: false, day: d, iso, reservations: matching, key: iso });
    }
    return cells;
  }, [calYear, calMonth, firstDayWeekday, daysInMonth, reservations]);

  return (
    <div className="space-y-6">
      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-800">
            Próxima Reserva en Finca
          </span>
          {nextUpcomingReservation ? (
            <p className="text-sm font-bold text-emerald-950 mt-0.5">
              {nextUpcomingReservation.guestName} ({nextUpcomingReservation.guestsCount} personas) •{' '}
              {formatDateReadable(nextUpcomingReservation.checkIn)} al{' '}
              {formatDateReadable(nextUpcomingReservation.checkOut)}
            </p>
          ) : (
            <p className="text-sm text-emerald-900 mt-0.5">
              No hay reservas próximas programadas desde hoy.
            </p>
          )}
        </div>
        {nextUpcomingReservation && (
          <button
            type="button"
            onClick={() => openReservationModal(nextUpcomingReservation)}
            className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shrink-0"
          >
            Ver / Editar Próxima Reserva
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl p-5 border border-slate-200 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 capitalize flex items-center gap-2">
              <CalendarIcon className="w-4 h-4 text-emerald-700" />
              {monthLabel}
            </h3>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  if (calMonth === 0) {
                    setCalMonth(11);
                    setCalYear((y) => y - 1);
                  } else {
                    setCalMonth((m) => m - 1);
                  }
                }}
                className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (calMonth === 11) {
                    setCalMonth(0);
                    setCalYear((y) => y + 1);
                  } else {
                    setCalMonth((m) => m + 1);
                  }
                }}
                className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-slate-500">
            {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {calendarCells.map((cell) => {
              if (cell.empty) {
                return <div key={cell.key} className="h-16 rounded-xl bg-slate-50/40" />;
              }
              const hasRes = cell.reservations.length > 0;
              const hasPartial = cell.reservations.some(
                (r: any) => (Number(r.paidAmount) || 0) < (Number(r.totalAmount) || 0)
              );

              return (
                <div
                  key={cell.key}
                  onClick={() => {
                    if (hasRes) openReservationModal(cell.reservations[0]);
                  }}
                  className={`h-16 rounded-xl border p-1.5 flex flex-col justify-between text-left transition ${
                    hasRes
                      ? hasPartial
                        ? 'bg-amber-50 border-amber-300 cursor-pointer hover:bg-amber-100'
                        : 'bg-emerald-50 border-emerald-300 cursor-pointer hover:bg-emerald-100'
                      : 'bg-white border-slate-100'
                  }`}
                >
                  <span className="text-xs font-bold text-slate-800">{cell.day}</span>
                  {hasRes && (
                    <span className="text-[10px] font-bold truncate text-slate-900">
                      {cell.reservations[0].guestName}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl p-5 border border-slate-200 space-y-3.5">
          <h3 className="text-base font-bold text-slate-900">Nueva Reserva</h3>
          <form onSubmit={handleCreateReservation} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-600 mb-1">Huésped</label>
                <input
                  type="text"
                  placeholder="Nombre completo"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Personas</label>
                <input
                  type="number"
                  min="1"
                  value={guestsCount}
                  onChange={(e) => setGuestsCount(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Entrada</label>
                <input
                  type="date"
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Salida</label>
                <input
                  type="date"
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Valor Total (COP)
                </label>
                <input
                  type="number"
                  min="1"
                  value={totalAmount}
                  onChange={(e) => setTotalAmount(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Abono Inicial (COP)
                </label>
                <input
                  type="number"
                  min="0"
                  value={paidAmount}
                  onChange={(e) => setPaidAmount(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Comentarios Adicionales
              </label>
              <textarea
                rows={2}
                placeholder="Hora de llegada, peticiones especiales, etc."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-bold transition"
            >
              Guardar Reserva
            </button>
          </form>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-5 border border-slate-200 space-y-3">
        <h3 className="text-base font-bold text-slate-900">Listado de Reservas</h3>
        <div className="divide-y divide-slate-100">
          {reservations.map((res) => {
            const pending = Math.max(
              0,
              (Number(res.totalAmount) || 0) - (Number(res.paidAmount) || 0)
            );
            return (
              <div
                key={res.id}
                onClick={() => openReservationModal(res)}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 cursor-pointer hover:bg-slate-50 px-2 rounded-xl transition"
              >
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {res.guestName} • {res.guestsCount} personas •{' '}
                    {diffDaysISO(res.checkIn, res.checkOut)} noche(s)
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatDateReadable(res.checkIn)} al {formatDateReadable(res.checkOut)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right text-xs">
                    <span className="block font-bold text-slate-800">
                      Total: {formatCOP(res.totalAmount)}
                    </span>
                    <span
                      className={`font-bold ${
                        pending > 0 ? 'text-amber-700' : 'text-emerald-700'
                      }`}
                    >
                      {pending > 0 ? `Falta: ${formatCOP(pending)}` : 'Pagada completa'}
                    </span>
                  </div>
                  <span className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-800 text-xs font-bold">
                    Detalle / Editar
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {selectedReservation && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 border border-slate-200 shadow-2xl space-y-5 my-8">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  Detalle y Edición de Reserva
                </h3>
                <p className="text-xs text-slate-500">
                  Edita fechas, huésped o comentarios, o registra un nuevo abono con soporte.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReservationId(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveReservationEdits} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-600 mb-1">Huésped</label>
                  <input
                    type="text"
                    value={editGuestName}
                    onChange={(e) => setEditGuestName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Personas</label>
                  <input
                    type="number"
                    min="1"
                    value={editGuestsCount}
                    onChange={(e) => setEditGuestsCount(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Entrada</label>
                  <input
                    type="date"
                    value={editCheckIn}
                    onChange={(e) => setEditCheckIn(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Salida</label>
                  <input
                    type="date"
                    value={editCheckOut}
                    onChange={(e) => setEditCheckOut(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Total COP</label>
                  <input
                    type="number"
                    min="0"
                    value={editTotalAmount}
                    onChange={(e) => setEditTotalAmount(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Abonado COP</label>
                  <input
                    type="number"
                    min="0"
                    value={editPaidAmount}
                    onChange={(e) => setEditPaidAmount(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Comentarios Adicionales
                </label>
                <textarea
                  rows={2}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
                >
                  Guardar Cambios de Reserva
                </button>
              </div>
            </form>

            <div className="border-t border-slate-200 pt-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase text-indigo-800">
                  Agregar Abono a la Fecha (Saldo pendiente:{' '}
                  {formatCOP(
                    Math.max(0, (Number(editTotalAmount) || 0) - (Number(editPaidAmount) || 0))
                  )}
                  )
                </span>
                <input
                  ref={paymentReceiptRef}
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={handleScanTransferReceipt}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => paymentReceiptRef.current?.click()}
                  className="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-xs font-bold flex items-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {isScanningPayment ? 'Leyendo...' : 'Escanear transferencia IA'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  type="date"
                  value={newPaymentDate}
                  onChange={(e) => setNewPaymentDate(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
                <input
                  type="number"
                  min="1"
                  placeholder="Valor abono COP"
                  value={newPaymentAmount}
                  onChange={(e) => setNewPaymentAmount(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold"
                />
                <button
                  type="button"
                  onClick={handleRegisterNewPayment}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                >
                  Registrar Abono
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// MÓDULO ESPECIAL: OBRA GRIS, CRÉDITO HIPOTECARIO Y COPROPIEDAD 50/50
// ============================================================================

function ConstructionMortgageModule({
  property,
  onUpdateProperty,
  onConvertToRental,
  showToast
}: any) {
  const [projectValuesMinimized, setProjectValuesMinimized] = useState(false);
  const [isEditingProjectValues, setIsEditingProjectValues] = useState(false);

  const [editAptPrice, setEditAptPrice] = useState(String(property.aptPrice ?? 213500000));
  const [editMortgageInitial, setEditMortgageInitial] = useState(
    String(property.mortgageInitial ?? 170000000)
  );
  const [editCesantiasUser, setEditCesantiasUser] = useState(
    String(property.cesantiasUser ?? 7400000)
  );
  const [editUserInitial, setEditUserInitial] = useState(
    String(property.userInitial ?? 25450000)
  );
  const [editUncleInitial, setEditUncleInitial] = useState(
    String(property.uncleInitial ?? 18050000)
  );
  const [editDeedsAmount, setEditDeedsAmount] = useState(String(property.deedsAmount ?? 4200000));
  const [editRemodelEstimated, setEditRemodelEstimated] = useState(
    String(property.remodelEstimated ?? 40000000)
  );
  const [initialLoaded, setInitialLoaded] = useState(Boolean(property.initialValuesLoaded ?? true));

  const [rateMode, setRateMode] = useState<'EA' | 'MV'>(property.rateMode || 'EA');
  const [annualEffectiveRate, setAnnualEffectiveRate] = useState(
    String(property.annualEffectiveRate ?? 11.8)
  );
  const [monthlyNominalRate, setMonthlyNominalRate] = useState(
    String(property.monthlyNominalRate ?? 0.93)
  );
  const [termMonths, setTermMonths] = useState(String(property.termMonths ?? 180));
  const [lifeInsuranceMonthly, setLifeInsuranceMonthly] = useState(
    String(property.lifeInsuranceMonthly ?? 85000)
  );
  const [showTable, setShowTable] = useState(true);

  const [contributor, setContributor] = useState<'user' | 'uncle'>('uncle');
  const [contribAmount, setContribAmount] = useState('');
  const [contribDestination, setContribDestination] = useState('Abono Extra a Capital');
  const [contribDate, setContribDate] = useState(getTodayISO());
  const [contribNote, setContribNote] = useState('');

  const handleSaveProjectValues = (e: React.FormEvent) => {
    e.preventDefault();
    const aptValNum = Math.max(0, Number(editAptPrice) || 0);
    const mortBaseNum = Math.max(0, Number(editMortgageInitial) || 0);
    const cesNum = Math.max(0, Number(editCesantiasUser) || 0);
    const uInitNum = Math.max(0, Number(editUserInitial) || 0);
    const tInitNum = Math.max(0, Number(editUncleInitial) || 0);
    const deedsNum = Math.max(0, Number(editDeedsAmount) || 0);
    const remodNum = Math.max(0, Number(editRemodelEstimated) || 0);

    onUpdateProperty((prop: any) => {
      const otherContribs = (prop.contributions || []).filter(
        (c: any) => c.id !== 'c-1' && c.id !== 'c-2'
      );
      const syncedInitials = initialLoaded
        ? [
            {
              id: 'c-1',
              contributor: 'user',
              destination: 'Cuota Inicial Apartamento',
              amount: uInitNum,
              date: prop.contributions?.[0]?.date || getTodayISO(),
              note: `Cuota inicial propia (incluye cesantías ${formatCOP(cesNum)})`
            },
            {
              id: 'c-2',
              contributor: 'uncle',
              destination: 'Cuota Inicial Apartamento',
              amount: tInitNum,
              date: prop.contributions?.[1]?.date || getTodayISO(),
              note: 'Cuota inicial aportada por mi tío'
            }
          ]
        : [];

      return {
        ...prop,
        aptPrice: aptValNum,
        mortgageInitial: mortBaseNum,
        cesantiasUser: cesNum,
        userInitial: initialLoaded ? uInitNum : 0,
        uncleInitial: initialLoaded ? tInitNum : 0,
        deedsAmount: deedsNum,
        remodelEstimated: remodNum,
        initialValuesLoaded: initialLoaded,
        contributions: [...syncedInitials, ...otherContribs]
      };
    });

    setIsEditingProjectValues(false);
    showToast('Valores base del proyecto y crédito actualizados.');
  };

  const handleToggleInitialLoad = () => {
    const nextState = !initialLoaded;
    setInitialLoaded(nextState);
    onUpdateProperty((prop: any) => {
      const otherContribs = (prop.contributions || []).filter(
        (c: any) => c.id !== 'c-1' && c.id !== 'c-2'
      );
      const uInit = Number(editUserInitial) || 0;
      const tInit = Number(editUncleInitial) || 0;
      const syncedInitials = nextState
        ? [
            {
              id: 'c-1',
              contributor: 'user',
              destination: 'Cuota Inicial Apartamento',
              amount: uInit,
              date: getTodayISO(),
              note: `Cuota inicial propia (incluye cesantías ${formatCOP(Number(editCesantiasUser) || 0)})`
            },
            {
              id: 'c-2',
              contributor: 'uncle',
              destination: 'Cuota Inicial Apartamento',
              amount: tInit,
              date: getTodayISO(),
              note: 'Cuota inicial aportada por mi tío'
            }
          ]
        : [];

      return {
        ...prop,
        initialValuesLoaded: nextState,
        userInitial: nextState ? uInit : 0,
        uncleInitial: nextState ? tInit : 0,
        contributions: [...syncedInitials, ...otherContribs]
      };
    });
    showToast(
      nextState
        ? 'Cargue inicial activado: cuotas iniciales incluidas en el cálculo.'
        : 'Cargue inicial pausado: cuotas iniciales excluidas temporalmente.'
    );
  };

  const getTxUserShare = (tx: any) => {
    const amt = Number(tx.amount) || 0;
    if (tx.paidBy === 'both') {
      const uAmt = Number(tx.userPaidAmount) || 0;
      const tot = Number(tx.amount) || 0;
      if (tot > 0 && uAmt > 0) return Math.min(amt, uAmt);
      return amt / 2;
    }
    if (tx.paidBy === 'uncle') return 0;
    return amt;
  };

  const getTxUncleShare = (tx: any) => {
    const amt = Number(tx.amount) || 0;
    if (tx.paidBy === 'both') {
      const uAmt = Number(tx.userPaidAmount) || 0;
      const tot = Number(tx.amount) || 0;
      if (tot > 0 && uAmt > 0) return Math.max(0, tot - uAmt);
      return amt / 2;
    }
    if (tx.paidBy === 'uncle') return amt;
    return 0;
  };

  const extraTxByUser = (property.transactions || [])
    .filter((t: any) => t.type === 'expense' && t.category !== 'Escrituras y Gastos Notariales')
    .reduce((acc: number, t: any) => acc + getTxUserShare(t), 0);

  const extraTxByUncle = (property.transactions || [])
    .filter((t: any) => t.type === 'expense' && t.category !== 'Escrituras y Gastos Notariales')
    .reduce((acc: number, t: any) => acc + getTxUncleShare(t), 0);

  const contribList: any[] = property.contributions || [];
  const contribUser = contribList
    .filter((c) => c.contributor === 'user')
    .reduce((acc, c) => acc + (Number(c.amount) || 0), 0);
  const contribUncle = contribList
    .filter((c) => c.contributor === 'uncle')
    .reduce((acc, c) => acc + (Number(c.amount) || 0), 0);

  const hasInitialInList = contribList.some((c) => c.id === 'c-1' || c.id === 'c-2');
  const deedsTotal = Number(property.deedsAmount) || 0;

  const totalUserPaid =
    (hasInitialInList ? contribUser : (Number(property.userInitial) || 0) + contribUser) +
    extraTxByUser +
    deedsTotal;

  const totalUnclePaid =
    (hasInitialInList ? contribUncle : (Number(property.uncleInitial) || 0) + contribUncle) +
    extraTxByUncle;

  const userCapitalizedFromTx = (property.transactions || [])
    .filter((t: any) => {
      if (t.type !== 'expense') return false;
      const cap =
        Number(t.capitalPart) > 0
          ? Number(t.capitalPart)
          : t.category === 'Abono Extra a Capital'
          ? Number(t.amount) || 0
          : 0;
      return cap > 0;
    })
    .reduce((acc: number, t: any) => {
      const cap =
        Number(t.capitalPart) > 0
          ? Number(t.capitalPart)
          : t.category === 'Abono Extra a Capital'
          ? Number(t.amount) || 0
          : 0;
      if (t.paidBy === 'both') {
        const tot = Number(t.amount) || 0;
        const uAmt = Number(t.userPaidAmount) || tot / 2;
        const ratio = tot > 0 ? Math.min(1, Math.max(0, uAmt / tot)) : 0.5;
        return acc + cap * ratio;
      }
      if (t.paidBy === 'uncle') return acc;
      return acc + cap;
    }, 0);

  const uncleCapitalizedFromTx = (property.transactions || [])
    .filter((t: any) => {
      if (t.type !== 'expense') return false;
      const cap =
        Number(t.capitalPart) > 0
          ? Number(t.capitalPart)
          : t.category === 'Abono Extra a Capital'
          ? Number(t.amount) || 0
          : 0;
      return cap > 0;
    })
    .reduce((acc: number, t: any) => {
      const cap =
        Number(t.capitalPart) > 0
          ? Number(t.capitalPart)
          : t.category === 'Abono Extra a Capital'
          ? Number(t.amount) || 0
          : 0;
      if (t.paidBy === 'both') {
        const tot = Number(t.amount) || 0;
        const uAmt = Number(t.userPaidAmount) || tot / 2;
        const ratio = tot > 0 ? Math.min(1, Math.max(0, uAmt / tot)) : 0.5;
        return acc + cap * (1 - ratio);
      }
      if (t.paidBy === 'uncle') return acc + cap;
      return acc;
    }, 0);

  const userCapitalizedFromContrib = contribList
    .filter(
      (c) =>
        c.id !== 'c-1' &&
        c.id !== 'c-2' &&
        c.contributor === 'user' &&
        ['Cuota Inicial Apartamento', 'Abono Extra a Capital'].includes(c.destination)
    )
    .reduce((acc, c) => acc + (Number(c.amount) || 0), 0);

  const uncleCapitalizedFromContrib = contribList
    .filter(
      (c) =>
        c.id !== 'c-1' &&
        c.id !== 'c-2' &&
        c.contributor === 'uncle' &&
        ['Cuota Inicial Apartamento', 'Abono Extra a Capital'].includes(c.destination)
    )
    .reduce((acc, c) => acc + (Number(c.amount) || 0), 0);

  const totalUserCapitalized =
    (Number(property.userInitial) || 0) + userCapitalizedFromContrib + userCapitalizedFromTx;

  const totalUncleCapitalized =
    (Number(property.uncleInitial) || 0) + uncleCapitalizedFromContrib + uncleCapitalizedFromTx;

  const totalCapitalized = Math.max(1, totalUserCapitalized + totalUncleCapitalized);
  const totalCashPaid = Math.max(1, totalUserPaid + totalUnclePaid);

  const userEquityPct = ((totalUserCapitalized / totalCapitalized) * 100).toFixed(1);
  const uncleEquityPct = ((totalUncleCapitalized / totalCapitalized) * 100).toFixed(1);
  const userCashPaidPct = ((totalUserPaid / totalCashPaid) * 100).toFixed(1);
  const uncleCashPaidPct = ((totalUnclePaid / totalCashPaid) * 100).toFixed(1);

  const aptVal = Math.max(0, Number(property.aptPrice) || 213500000);
  const baseMortgage = Math.max(0, Number(property.mortgageInitial) || 170000000);
  const downPaymentNeeded = Math.max(0, aptVal - baseMortgage);
  const remodelVal = Math.max(0, Number(property.remodelEstimated) || 40000000);
  const totalProjectCost = aptVal + deedsTotal + remodelVal;

  const nMonths = Math.max(1, Number(termMonths) || 180);
  const insuranceVal = Math.max(0, Number(lifeInsuranceMonthly) || 0);

  let iMonthly = 0;
  if (rateMode === 'EA') {
    const eaDecimal = Math.max(0, (Number(annualEffectiveRate) || 0) / 100);
    iMonthly = Math.pow(1 + eaDecimal, 1 / 12) - 1;
  } else {
    iMonthly = Math.max(0, (Number(monthlyNominalRate) || 0) / 100);
  }

  const displayedRatePct =
    rateMode === 'EA'
      ? (Number(annualEffectiveRate) || 0).toFixed(2)
      : (Number(monthlyNominalRate) || 0).toFixed(2);

  const equivalentRateLabel =
    rateMode === 'EA'
      ? `Equivalente MV: ${(iMonthly * 100).toFixed(2)}% mensual`
      : `Equivalente EA: ${((Math.pow(1 + iMonthly, 12) - 1) * 100).toFixed(2)}% efectivo anual`;

  const schedule = useMemo(() => {
    const txs: any[] = property.transactions || [];
    const currentInstallmentCount = txs.filter(
      (t) => t.type === 'expense' && t.category === 'Cuota Crédito Hipotecario'
    ).length;

    const extraCapitalFromContrib = contribList
      .filter((c) => c.destination === 'Abono Extra a Capital')
      .reduce((s, c) => s + (Number(c.amount) || 0), 0);

    const extraCapitalFromTx = txs
      .filter((t) => t.type === 'expense' && t.category === 'Abono Extra a Capital')
      .reduce(
        (s, t) =>
          s + (Number(t.capitalPart) > 0 ? Number(t.capitalPart) : Number(t.amount) || 0),
        0
      );

    const basePayment =
      iMonthly === 0
        ? baseMortgage / nMonths
        : (baseMortgage * iMonthly) / (1 - Math.pow(1 + iMonthly, -nMonths));

    let runningBalance = baseMortgage;
    for (let i = 0; i < currentInstallmentCount && runningBalance > 0; i++) {
      const interestStep = runningBalance * iMonthly;
      const capStep = Math.min(runningBalance, Math.max(0, basePayment - interestStep));
      runningBalance = Math.max(0, runningBalance - capStep);
    }

    const explicitCapitalFromInstallments = txs
      .filter(
        (t) =>
          t.type === 'expense' &&
          t.category === 'Cuota Crédito Hipotecario' &&
          (Number(t.capitalPart) || 0) > 0
      )
      .reduce((s, t) => s + (Number(t.capitalPart) || 0), 0);

    const totalCapitalReduced =
      extraCapitalFromContrib + extraCapitalFromTx + explicitCapitalFromInstallments;

    const currentPrincipal = Math.max(0, runningBalance - totalCapitalReduced);
    const remainingMonths = Math.max(1, nMonths - currentInstallmentCount);

    const nextBasePayment =
      currentPrincipal === 0
        ? 0
        : iMonthly === 0
        ? currentPrincipal / remainingMonths
        : (currentPrincipal * iMonthly) / (1 - Math.pow(1 + iMonthly, -remainingMonths));

    let balance = currentPrincipal;
    const rows: any[] = [];
    for (let m = 1; m <= remainingMonths; m++) {
      const interest = balance * iMonthly;
      const capital = Math.min(balance, nextBasePayment - interest);
      balance = Math.max(0, balance - capital);
      rows.push({
        month: currentInstallmentCount + m,
        capital,
        interest,
        insurance: insuranceVal,
        totalWithInsurance: capital + interest + insuranceVal,
        balance
      });
    }

    return {
      baseMortgage,
      currentPrincipal,
      totalCapitalReduced,
      currentInstallmentCount,
      basePayment: nextBasePayment,
      insurance: insuranceVal,
      rows
    };
  }, [property.transactions, contribList, baseMortgage, iMonthly, nMonths, insuranceVal]);

  const handleAddContribution = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(contribAmount) || 0;
    if (val <= 0) {
      showToast('Ingresa un monto de aporte válido.');
      return;
    }

    const newContrib = {
      id: `c-${Date.now()}`,
      contributor,
      destination: contribDestination,
      amount: val,
      date: contribDate || getTodayISO(),
      note: contribNote.trim() || `${contribDestination} (${contributor === 'user' ? 'Tú' : 'Tío'})`
    };

    const newTx = {
      id: `tx-c-${Date.now()}`,
      type: 'expense',
      category:
        contribDestination === 'Abono Extra a Capital'
          ? 'Abono Extra a Capital'
          : contribDestination === 'Cuota Crédito Hipotecario'
          ? 'Cuota Crédito Hipotecario'
          : 'Remodelación / Obra Gris',
      amount: val,
      date: contribDate || getTodayISO(),
      description: newContrib.note,
      paidBy: contributor,
      userPaidAmount: contributor === 'user' ? val : 0,
      capitalPart:
        contribDestination === 'Abono Extra a Capital' ||
        contribDestination === 'Cuota Inicial Apartamento'
          ? val
          : 0,
      receiptName: ''
    };

    onUpdateProperty((prop: any) => ({
      ...prop,
      contributions: [...(prop.contributions || []), newContrib],
      transactions: [...(prop.transactions || []), newTx].sort((a: any, b: any) =>
        String(b.date).localeCompare(String(a.date))
      )
    }));

    setContribAmount('');
    setContribNote('');
    showToast('Aporte registrado y porcentajes actualizados.');
  };

  return (
    <div className="space-y-6">
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <FileSignature className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm text-amber-950">
            <p className="font-bold">
              Escritura actualmente a tu nombre • Acuerdo de participación final: 50% Tú / 50% Tu Tío
            </p>
            <p className="text-amber-800 mt-0.5">
              El porcentaje de capitalización se calcula según el dinero que realmente va a
              capital/cuota inicial (excluyendo intereses y seguros que no capitalizan), y también
              puedes ver el desembolso total de caja.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onConvertToRental}
          className="px-3.5 py-2 rounded-xl bg-amber-900 hover:bg-amber-950 text-white text-xs font-bold shrink-0"
        >
          Pasar a Arriendo
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full">
              Tu Participación (Capitalizado)
            </span>
            <span className="text-2xl font-extrabold text-blue-700">{userEquityPct}%</span>
          </div>
          <p className="text-xs text-slate-500">
            Meta acordada: 50.0% • Desembolso total en caja: {userCashPaidPct}%
          </p>
          <div className="pt-2 border-t border-slate-100 space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600">Capital acumulado por ti:</span>
              <span className="font-bold text-slate-900">{formatCOP(totalUserCapitalized)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Total pagado en caja (incl. escrituras):</span>
              <span className="font-semibold text-slate-800">{formatCOP(totalUserPaid)}</span>
            </div>
            <div className="flex justify-between text-xs text-slate-500">
              <span>Cesantías registradas:</span>
              <span>{formatCOP(Number(property.cesantiasUser) || 0)}</span>
            </div>
            <div className="flex justify-between text-xs text-slate-500">
              <span>Escrituras pagadas:</span>
              <span>{formatCOP(deedsTotal)}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
              Participación de tu Tío (Capitalizado)
            </span>
            <span className="text-2xl font-extrabold text-emerald-700">{uncleEquityPct}%</span>
          </div>
          <p className="text-xs text-slate-500">
            Meta acordada: 50.0% • Desembolso total en caja: {uncleCashPaidPct}%
          </p>
          <div className="pt-2 border-t border-slate-100 space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600">Capital acumulado por tu tío:</span>
              <span className="font-bold text-slate-900">{formatCOP(totalUncleCapitalized)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Total pagado en caja por tu tío:</span>
              <span className="font-semibold text-slate-800">{formatCOP(totalUnclePaid)}</span>
            </div>
            <div className="flex justify-between text-xs text-slate-500">
              <span>Diferencia en capitalización frente al 50/50:</span>
              <span className="font-semibold text-slate-700">
                {formatCOP(Math.abs(totalUserCapitalized - totalUncleCapitalized))}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-5 border border-slate-200 space-y-3.5">
        <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Users className="w-4 h-4 text-indigo-600" />
          Registrar Aporte de Socio (Tú o Tu Tío)
        </h3>
        <form onSubmit={handleAddContribution} className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          <select
            value={contributor}
            onChange={(e) => setContributor(e.target.value as 'user' | 'uncle')}
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white"
          >
            <option value="uncle">Aporta Mi Tío</option>
            <option value="user">Aporto Yo</option>
          </select>

          <select
            value={contribDestination}
            onChange={(e) => setContribDestination(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
          >
            <option value="Abono Extra a Capital">Abono Extra a Capital</option>
            <option value="Cuota Crédito Hipotecario">Cuota Crédito Hipotecario</option>
            <option value="Remodelación / Obra Gris">Remodelación / Obra Gris</option>
          </select>

          <input
            type="number"
            min="1"
            placeholder="Valor COP"
            value={contribAmount}
            onChange={(e) => setContribAmount(e.target.value)}
            required
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
          />

          <input
            type="date"
            value={contribDate}
            onChange={(e) => setContribDate(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
          />

          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
          >
            Guardar Aporte
          </button>
        </form>
      </div>

      <div className="bg-white rounded-2xl p-5 border border-slate-200 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Valores del Proyecto y Aportes Iniciales
            </h3>
            <p className="text-xs text-slate-500">
              Cargue inicial:{' '}
              <strong className={initialLoaded ? 'text-emerald-700' : 'text-amber-700'}>
                {initialLoaded ? 'Cargado y activo' : 'No cargado / pausado'}
              </strong>{' '}
              • Base crédito: <strong className="text-slate-800">{formatCOP(baseMortgage)}</strong>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleToggleInitialLoad}
              className={`text-xs font-bold px-3 py-1.5 rounded-lg border transition ${
                initialLoaded
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                  : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
              }`}
            >
              {initialLoaded ? 'Cargue Inicial: Activo' : 'Activar Cargue Inicial'}
            </button>
            <button
              type="button"
              onClick={() => setIsEditingProjectValues((prev) => !prev)}
              className="text-xs font-bold text-slate-800 hover:bg-slate-200 px-3 py-1.5 rounded-lg bg-slate-100"
            >
              {isEditingProjectValues ? 'Cancelar edición' : 'Editar valores'}
            </button>
            <button
              type="button"
              onClick={() => setProjectValuesMinimized((prev) => !prev)}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 px-3 py-1.5 rounded-lg bg-indigo-50"
            >
              {projectValuesMinimized ? 'Mostrar valores' : 'Minimizar valores'}
            </button>
          </div>
        </div>

        {!projectValuesMinimized && !isEditingProjectValues && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-xs text-slate-500 block">Valor Apartamento</span>
              <strong className="text-slate-900">{formatCOP(aptVal)}</strong>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-xs text-slate-500 block">Base Crédito Hipotecario</span>
              <strong className="text-indigo-900">{formatCOP(baseMortgage)}</strong>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-xs text-slate-500 block">Cuota Inicial Estimada</span>
              <strong className="text-slate-900">{formatCOP(downPaymentNeeded)}</strong>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-xs text-slate-500 block">Escrituras y Notaría</span>
              <strong className="text-slate-900">{formatCOP(deedsTotal)}</strong>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-xs text-slate-500 block">Remodelación Estimada</span>
              <strong className="text-slate-900">{formatCOP(remodelVal)}</strong>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-xs text-slate-500 block">Cuota Inicial Tú (incl. cesantías)</span>
              <strong className="text-slate-900">
                {formatCOP(Number(property.userInitial) || 0)}
              </strong>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-xs text-slate-500 block">Cuota Inicial Tío</span>
              <strong className="text-slate-900">
                {formatCOP(Number(property.uncleInitial) || 0)}
              </strong>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-xs text-slate-500 block">Costo Total Proyectado</span>
              <strong className="text-slate-950">{formatCOP(totalProjectCost)}</strong>
            </div>
          </div>
        )}

        {!projectValuesMinimized && isEditingProjectValues && (
          <form onSubmit={handleSaveProjectValues} className="space-y-3 pt-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="block font-bold text-slate-600 mb-1">Valor Apartamento (COP)</label>
                <input
                  type="number"
                  min="0"
                  value={editAptPrice}
                  onChange={(e) => setEditAptPrice(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-indigo-700 mb-1">
                  Base Crédito Hipotecario (COP)
                </label>
                <input
                  type="number"
                  min="0"
                  value={editMortgageInitial}
                  onChange={(e) => setEditMortgageInitial(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-indigo-300 text-sm font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">
                  Cuota Inicial Tú (COP)
                </label>
                <input
                  type="number"
                  min="0"
                  value={editUserInitial}
                  onChange={(e) => setEditUserInitial(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">
                  Cuota Inicial Tío (COP)
                </label>
                <input
                  type="number"
                  min="0"
                  value={editUncleInitial}
                  onChange={(e) => setEditUncleInitial(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">
                  Cesantías Aplicadas (COP)
                </label>
                <input
                  type="number"
                  min="0"
                  value={editCesantiasUser}
                  onChange={(e) => setEditCesantiasUser(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">
                  Escrituras / Notaría (COP)
                </label>
                <input
                  type="number"
                  min="0"
                  value={editDeedsAmount}
                  onChange={(e) => setEditDeedsAmount(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">
                  Remodelación Estimada (COP)
                </label>
                <input
                  type="number"
                  min="0"
                  value={editRemodelEstimated}
                  onChange={(e) => setEditRemodelEstimated(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
                >
                  Guardar Cambios de Valores
                </button>
              </div>
            </div>
          </form>
        )}
      </div>

      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Calculator className="w-4 h-4 text-indigo-600" />
              Tabla de Amortización Francesa y Seguro de Vida
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {equivalentRateLabel} • Base inicial:{' '}
              <strong className="text-slate-800">{formatCOP(schedule.baseMortgage)}</strong> • Saldo
              actual amortización:{' '}
              <strong className="text-indigo-900">{formatCOP(schedule.currentPrincipal)}</strong>
              {schedule.currentInstallmentCount > 0 && (
                <span> • Cuotas registradas: {schedule.currentInstallmentCount}</span>
              )}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setRateMode('EA')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                rateMode === 'EA'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Tasa EA
            </button>
            <button
              type="button"
              onClick={() => setRateMode('MV')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                rateMode === 'MV'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Tasa MV
            </button>
            <button
              type="button"
              onClick={() => setShowTable((prev) => !prev)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition"
            >
              {showTable ? 'Ocultar tabla' : 'Ver tabla'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
              {rateMode === 'EA' ? 'Tasa Efectiva Anual (% EA)' : 'Tasa Mes Vencido (% MV)'}
            </label>
            <input
              type="number"
              step="0.01"
              value={rateMode === 'EA' ? annualEffectiveRate : monthlyNominalRate}
              onChange={(e) =>
                rateMode === 'EA'
                  ? setAnnualEffectiveRate(e.target.value)
                  : setMonthlyNominalRate(e.target.value)
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
              Plazo (Meses)
            </label>
            <input
              type="number"
              value={termMonths}
              onChange={(e) => setTermMonths(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
              Seguro de Vida / Mes (COP)
            </label>
            <input
              type="number"
              value={lifeInsuranceMonthly}
              onChange={(e) => setLifeInsuranceMonthly(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold"
            />
          </div>

          <div className="bg-indigo-50/80 border border-indigo-100 rounded-xl p-3 flex flex-col justify-center">
            <span className="text-[11px] font-bold text-indigo-800 uppercase">
              Próxima Cuota Total ({displayedRatePct}% {rateMode})
            </span>
            <span className="text-base font-extrabold text-indigo-950 mt-0.5">
              {formatCOP(schedule.basePayment + schedule.insurance)}
            </span>
            <span className="text-[11px] text-indigo-700">
              Crédito: {formatCOP(schedule.basePayment)} + Seguro: {formatCOP(schedule.insurance)}
            </span>
          </div>
        </div>

        {showTable && (
          <div className="overflow-x-auto max-h-80 border border-slate-200 rounded-xl">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-100 text-slate-700 sticky top-0">
                <tr>
                  <th className="py-2.5 px-3 font-bold">Mes</th>
                  <th className="py-2.5 px-3 font-bold">Abono Capital</th>
                  <th className="py-2.5 px-3 font-bold">Intereses</th>
                  <th className="py-2.5 px-3 font-bold">Seguro Vida</th>
                  <th className="py-2.5 px-3 font-bold">Total Mes</th>
                  <th className="py-2.5 px-3 font-bold">Saldo Crédito</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {schedule.rows.slice(0, 60).map((row) => (
                  <tr key={row.month} className="hover:bg-slate-50">
                    <td className="py-2 px-3 font-semibold text-slate-700">#{row.month}</td>
                    <td className="py-2 px-3 text-emerald-700 font-semibold">
                      {formatCOP(row.capital)}
                    </td>
                    <td className="py-2 px-3 text-amber-700">{formatCOP(row.interest)}</td>
                    <td className="py-2 px-3 text-indigo-700">{formatCOP(row.insurance)}</td>
                    <td className="py-2 px-3 font-bold text-slate-900">
                      {formatCOP(row.totalWithInsurance)}
                    </td>
                    <td className="py-2 px-3 text-slate-700">{formatCOP(row.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
