import { useEffect, useState } from "react";
import { BookOpenCheck, CheckCircle2, CreditCard, Receipt, RotateCcw, SearchX, Wallet, XCircle } from "lucide-react";

import api from "../../../api/axios";
import { User_type } from "../../../interfaces/user";
import { Enrollment_type } from "../../../interfaces/enrollment";

import SplitPanel from "../../../components/ui_2nd/SplitPanel";
import Grid from "../../../components/ui_2nd/Grid";
import Searchbar from "../../../components/ui_2nd/Searchbar";
import PageHeader from "../../../components/ui_2nd/PageHeader";
import ResultCount from "../../../components/ui_2nd/ResultCount";
import DatabaseState from "../../../components/ui_2nd/DatabaseState";


// #region --> config
    // card color + icon are driven by the payment reason
    const REASON = {
        "Course enrollment": {
            label: "Enrollment",
            icon: BookOpenCheck,
            band: "bg-amber-600",
            tile: "bg-amber-100 text-amber-700",
            button: "bg-amber-600 hover:bg-amber-700 focus-visible:ring-amber-600",
        },
        "Assessment retake": {
            label: "Retake",
            icon: RotateCcw,
            band: "bg-purple-600",
            tile: "bg-purple-100 text-purple-700",
            button: "bg-purple-600 hover:bg-purple-700 focus-visible:ring-purple-600",
        },
    } as const;

    const REASON_FALLBACK = {
        label: "Other payment",
        icon: Receipt,
        band: "bg-slate-600",
        tile: "bg-slate-100 text-slate-600",
        button: "bg-slate-700 hover:bg-slate-800 focus-visible:ring-slate-700",
    };

    // the button shows the payment status once there is nothing left to pay
    const DONE = {
        paid: {
            label: "Paid",
            icon: CheckCircle2,
            style: "border border-emerald-300 bg-emerald-50 text-emerald-800",
        },
        cancelled: {
            label: "Cancelled",
            icon: XCircle,
            style: "border border-slate-200 bg-slate-100 text-slate-500",
        },
    } as const;

    const formatMoney = (value: unknown) => {
        const n = Number(value);
        return Number.isNaN(n) ? "-" : `RM ${n.toFixed(2)}`;
    };
// #endregion


export default function Payment() {

    // #region 1) --> useState
        const [searchDatabase, setSearchDatabase] = useState('')
        const [spinner, setSpinner] = useState(true)
        const [databasePayment, setDatabase_payment] = useState<Enrollment_type[]>([])
        const [user, ] = useState<User_type | null>(() => {
            return JSON.parse(localStorage.getItem('user') || 'null');
        });
    // #endregion


    // #region 2) --> database
        useEffect(() => {
            setSpinner(true)

            api.get(`/payment`, {
                params: {
                    usr_id: user?.id,
                    switch: 'staff',
                }
            })
            .then((response) => setDatabase_payment(response.data.data))
            .catch((error) => console.error('Error fetching:', error))
            .finally(() => setSpinner(false))
        }, [user?.id]);
    //#endregion


    // #region 3) --> searchbar
        const filteredPayment = databasePayment.filter((data) => {
            const search = searchDatabase.toLowerCase().trim()

            return (
                data.course?.crs_title?.toLowerCase().includes(search) ||
                data.payment?.pym_reason?.toLowerCase().includes(search) ||
                data.payment?.pym_status?.toLowerCase().includes(search) ||
                String(data.payment?.pym_price).toLowerCase().includes(search) ||
                String(data.course?.crs_price).toLowerCase().includes(search)
            )
        })
    //#endregion


    return (
        <div className="space-y-6">

            {/* Page header */}
            <PageHeader title="Payment" description="View your payment history and manage transactions."/>

            <SplitPanel
                content_1={
                    <Grid>
                        <Searchbar value={searchDatabase} onChange={(e: any) => setSearchDatabase(e.target.value)} placeholder="Search by course, reason, ...."/>
                    </Grid>
                }
                content_2={
                    <Grid>

                        {/* Result count */}
                        {!spinner && (
                            <ResultCount  label="payment" filteredDatabase={filteredPayment} searchDatabase={searchDatabase}/>
                        )}

                        {/* Database state */}
                        <DatabaseState
                            spinner={spinner}
                            filteredDatabase={filteredPayment}
                            searchDatabase={searchDatabase}
                            label="payments"
                            description="Your payment history will appear here once you enroll in a paid course."
                            searchDescription="Try a different course name or reason."
                        />

                        {/* Payment cards */}
                        {!spinner && filteredPayment.length > 0 && (
                            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                                {filteredPayment.map((row) => {
                                    const reason = REASON[row.payment?.pym_reason as keyof typeof REASON] ?? REASON_FALLBACK;
                                    const ReasonIcon = reason.icon;
                                    const done = DONE[row.payment?.pym_status as keyof typeof DONE];
                                    const isPaid = row.payment?.pym_status === 'paid';
                                    const ActionIcon = done?.icon ?? CreditCard;

                                    return (
                                        // <article key={row.id} className="flex flex-col overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-sm transition-shadow hover:shadow-lg">
                                        <article key={row.id} className="flex flex-col overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
                                            {/* Reason */}
                                            <div className={`px-5 py-2.5 text-center text-base font-bold tracking-wide text-white ${reason.band}`}>
                                                {reason.label}
                                            </div>

                                            <div className="flex flex-1 flex-col p-5">

                                                {/* Illustration + course */}
                                                <div className="flex items-center gap-4">
                                                    <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${reason.tile}`}>
                                                        <ReasonIcon size={28} strokeWidth={1.75} />
                                                    </div>

                                                    <h3 className="line-clamp-2 min-w-0 flex-1 text-lg font-bold leading-snug text-slate-900">
                                                        {row.course?.crs_title}
                                                    </h3>
                                                </div>

                                                {/* Amounts */}
                                                <div className="mt-5 grid grid-cols-2 gap-3">
                                                    <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
                                                        <div className="flex items-center gap-1.5 text-sm text-slate-600">
                                                            <Receipt size={14} className="text-slate-500" />
                                                            Due
                                                        </div>
                                                        <p className="mt-1 text-lg font-bold tabular-nums text-slate-900">
                                                            {formatMoney(row.course?.crs_price)}
                                                        </p>
                                                    </div>

                                                    <div className={`rounded-lg border px-3 py-2.5 ${isPaid ? 'border-emerald-200 bg-emerald-50' : 'border-slate-200 bg-slate-50'}`}>
                                                        <div className="flex items-center gap-1.5 text-sm text-slate-600">
                                                            <CreditCard size={14} className={isPaid ? 'text-emerald-600' : 'text-slate-500'} />
                                                            Paid
                                                        </div>
                                                        <p className={`mt-1 text-lg font-bold tabular-nums ${isPaid ? 'text-emerald-800' : 'text-slate-900'}`}>
                                                            {formatMoney(row.payment?.pym_price)}
                                                        </p>
                                                    </div>
                                                </div>

                                                {/* Action */}
                                                <div className="mt-auto pt-5">
                                                    <button
                                                        onClick={() => { /*KIV for now*/ }}
                                                        disabled={!!done}
                                                        className={`flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-base font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
                                                            done
                                                                ? `cursor-not-allowed ${done.style}`
                                                                : `cursor-pointer text-white ${reason.button}`
                                                        }`}
                                                    >
                                                        <ActionIcon size={18} />
                                                        {done?.label ?? 'Pay now'}
                                                    </button>
                                                </div>
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        )}

                    </Grid>
                }
            />
        </div>
    )
}