import { useCallback, useEffect, useState } from "react";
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
import CardBase from "../../../components/ui_2nd/Card_base";
import CardInfo from "../../../components/ui_2nd/Card_info";
import { Payment_type } from "../../../interfaces/payment";


// #region --> config
    // card color + icon are driven by the payment reason
    const REASON = {
        "Course enrollment": {
            label: "Enrollment",
            icon: BookOpenCheck,
            band: "bg-orange-600",
            tile: "bg-orange-100 text-orange-700",
            button: "bg-orange-600 hover:bg-orange-700 focus-visible:ring-orange-600",
            labelColor: "bg-orange-100 text-orange-800"
        },
        "Assessment retake": {
            label: "Retake",
            icon: RotateCcw,
            band: "bg-purple-700",
            tile: "bg-purple-100 text-purple-700",
            button: "bg-purple-700 hover:bg-purple-800 focus-visible:ring-purple-700",
            labelColor: "bg-purple-100 text-purple-800"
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
        // searchbar
        const [searchDatabase, setSearchDatabase] = useState('')
        // spinner
        const [spinner, setSpinner] = useState(true)
        // loading
        const [isLoading, setIsLoading] = useState(false)
        // user
        const [user, ] = useState<User_type | null>(() => {
            return JSON.parse(localStorage.getItem('user') || 'null');
        });

    // #endregion


    // #region 3) --> method
        const handleUpdate_payment = async(data: Enrollment_type, payment: Payment_type) => {

            setIsLoading(true)

            try {
                if (payment.pym_reason == 'Course enrollment') {
                    await api.put(`/payment/${payment.id}`, {
                        erl_id: data.id,
                        erl_crs_id: data.course?.id,
                        switch: 'enrollment'
                    });
                }
                else if (payment.pym_reason == 'Assessment retake') {
                    await api.put(`/payment/${payment.id}`, {
                        erl_id: data.id,
                        erl_asm_id: payment.assessment?.id,
                        switch: 'retake'
                    });
                }

                fetchData_payment()
            }
            catch(error) {
                console.error('Error:', error);
                // console.error('Error:', error.response.data);
            }
            finally {
                setIsLoading(false)
            }
        }

    //#endregion


    // #region 4) --> database

        // fetch payment
        const [databasePayment, setDatabase_payment] = useState<Enrollment_type[]>([])
        const fetchData_payment = useCallback((signal?: AbortSignal) => {

            // loading
            setSpinner(true)

            api.get(`/payment`, {
              params: {
                usr_id: user?.id,
                switch: 'staff',
              },
              signal: signal
            })
            .then((response) => {
                console.log('response  = ',response.data.data)
                setDatabase_payment(response.data.data);
            })
            .catch((error) => {
                console.error('Error fetching:', error);
            })
            .finally(() => {
                if (!signal?.aborted) 
                    setSpinner(false);
            })
        }, [user?.id]);

        useEffect(() => {
            const controller = new AbortController();
            fetchData_payment(controller.signal)
           
            return () => controller.abort();
        }, [])
        
    //#endregion


    // #region 5) --> searchbar
        const filteredPayment = databasePayment.filter((data) => {
            const search = searchDatabase.toLowerCase().trim()

            return (
                data.course?.crs_title?.toLowerCase().includes(search) ||
                data.payments?.some(payment =>
                    payment.pym_reason?.toLowerCase().includes(search) ||
                    payment.pym_status?.toLowerCase().includes(search) ||
                    String(payment.pym_price).toLowerCase().includes(search)
                ) ||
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
                            <CardBase
                                columns={3}
                                items={filteredPayment.flatMap((row) =>
                                    (row.payments ?? []).map((payment) => {
                                        const reason = REASON[payment.pym_reason as keyof typeof REASON] ?? REASON_FALLBACK;
                                        const done = DONE[payment.pym_status as keyof typeof DONE];
                                        const ReasonIcon = reason.icon;
                                        const ActionIcon = done?.icon ?? CreditCard;

                                        return {
                                            id: payment.id,
                                            header: reason.label,
                                            headerColor: reason.band,
                                            icon: <ReasonIcon size={28} strokeWidth={1.75} />,
                                            iconColor: reason.tile,
                                            title: row.course?.crs_title,
                                            subtitleLabel: payment.assessment?.asm_title,
                                            subtitleLabel_color: reason.labelColor,

                                            content: (
                                                <div className="mt-5 grid grid-cols-2 gap-3">
                                                    <CardInfo
                                                        icon={Receipt}
                                                        label="Due"
                                                        data={formatMoney(payment.pym_asm_id? payment.assessment?.asm_price_retake : row.course?.crs_price)}
                                                    />

                                                    <CardInfo
                                                        icon={CreditCard}
                                                        label="Paid"
                                                        data={formatMoney(payment.pym_price)}
                                                    />
                                                </div>
                                            ),

                                            action: (
                                                <button
                                                    disabled={!!done || isLoading}
                                                    onClick={() => handleUpdate_payment(row, payment)}
                                                    className={`flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-base font-semibold transition-all ${
                                                        done
                                                            ? `cursor-not-allowed ${done.style}`
                                                            : isLoading
                                                                ? "cursor-not-allowed bg-gray-300 text-gray-500 opacity-60"
                                                                : `cursor-pointer text-white ${reason.button}`
                                                    }`}
                                                >
                                                    <ActionIcon size={18} />
                                                    {done?.label ?? "Pay now"}
                                                </button>
                                            ),
                                        };
                                    })
                                )}
                            />
                        )}

                    </Grid>
                }
            />
        </div>
    )
}