import { useCallback, useEffect, useState } from "react";
import api from "../../api/axios";
import { useNavigate } from "react-router";
import { User_type } from "../../interfaces/user";

import Table, { type Column } from "../../components/ui_2nd/Table";
import SplitPanel from "../../components/ui_2nd/SplitPanel";
import Grid from "../../components/ui_2nd/Grid";
import Searchbar from "../../components/ui_2nd/Searchbar";
import PageHeader from "../../components/ui_2nd/PageHeader";
import { Payment_type } from "../../interfaces/payment";

export default function Payment() {

    // #region 1) --> useState
        // searchbar
        const [searchDatabase, setSearchDatabase] = useState('')
      // navigate
      const navigate = useNavigate();
      // spinner
      const [spinner, setSpinner] = useState(false)

    // #endregion


    // #region 4) --> database

        // fetch payment
        const [databasePayment, setDatabase_payment] = useState<Payment_type[]>([])
        const fetchData_payment = useCallback((signal?: AbortSignal) => {

            // loading
            setSpinner(true)

            api.get(`/payment`, {
              params: {
                switch: 'admin',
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
        }, []);

        useEffect(() => {
            const controller = new AbortController();
            fetchData_payment(controller.signal)
            
            return () => controller.abort();
        }, [])

      // tableTitle
      const tableTitle_payment: Column<Payment_type>[] = [
            {
                key: "1",
                header: "Learner",
                render: (row) => 
                    <span>{row.enrollment?.user?.usr_name}</span>
            },
            {
                key: "2",
                header: "Course",
                render: (row) => 
                    <span>{row.enrollment?.course?.crs_title}</span>
            },
            {
                key: "3",
                header: "Amount Due",
                render: (row) => 
                    <span>{row.enrollment?.course?.crs_price}</span>
            },
            {
                key: "4",
                header: "Amount Paid",
                render: (row) => (
                    <div>
                        {row && (
                            <div key={row.id}>
                                RM{Number(row.pym_price || 0).toLocaleString('en-MY', {
                                    minimumFractionDigits: 2
                                })}
                            </div>
                        )}
                    </div>
                )
            },
            {
                key: "5",
                header: "Reason",
                render: (row) => (
                    <div>
                        {row && (
                            row.pym_reason === 'Course enrollment' ? (
                                <span className="py-1 px-2 rounded-full bg-amber-100 text-amber-600">
                                    Enrollment
                                </span>
                            ) : (
                                <span className="py-1 px-2 rounded-full bg-purple-100 text-purple-600">
                                    Retake
                                </span>
                            )
                        )}
                    </div>
                )
            },
            {
                key: "6",
                header: "Status",
                render: (row) => (
                    <div>
                        {row?.pym_status === 'paid' ? (
                            <span className="py-1 px-2 rounded-full bg-green-100 text-green-600">
                                Completed
                            </span>
                        ) : row?.pym_status === 'pending' ? (
                            <span className="py-1 px-2 rounded-full bg-amber-100 text-amber-600">
                                Pending
                            </span>
                        ) : row?.pym_status === 'cancelled' ? (
                            <span className="py-1 px-2 rounded-full bg-red-100 text-red-600">
                                Cancelled
                            </span>
                        ) : null}
                    </div>
                )
            },
      ];

    //#endregion


    // #region 5) --> searchbar
        const filteredPayment = databasePayment.filter((data) => {
            const search = searchDatabase.toLowerCase().trim()

            return (
                data.enrollment?.course?.crs_title.toLowerCase().includes(search) ||
                data.pym_reason.toLowerCase().includes(search) ||
                String(data.pym_price).toLowerCase().includes(search) ||
                String(data.enrollment?.course?.crs_price).toLowerCase().includes(search) ||
                data.pym_reason.toLowerCase().includes(search) ||
                data.enrollment?.user?.usr_name.toLowerCase().includes(search)
            )
        })
    //#endregion


    return (
        <div className="space-y-6">

            <div className="flex items-center justify-between">
                {/* Page header */}
                <div className="-mb-6">
                    <PageHeader title="Payments" description="Display payment history made by learner"/>
                </div>
            </div>

            {/* Table */}
            <SplitPanel
                content_1={
                    <>
                    {/* Searchbar */}
                    <Grid>
                        <Searchbar value={searchDatabase} onChange={(e: any) => setSearchDatabase(e.target.value)} placeholder="Search by course, reason, ...."/>
                    </Grid>
                    </>
                }
                content_2={
                    <>
                        {/* Table */}
                        <Grid>
                            <Table fieldName={tableTitle_payment} data={filteredPayment} loading={spinner}/>
                        </Grid>
                    </>
                }
            />
        </div>
    )
}