import { Search, Filter, Plus, MoreVertical, X, Eye, SquarePen, Trash2 } from "lucide-react";
import { Badge } from "../../../components/ui/badge";
import { useCallback, useEffect, useState } from "react";
import { Category_type } from "../../../interfaces/category";

import Table, { type Column } from "../../../components/ui_2nd/Table";
import Grid from "../../../components/ui_2nd/Grid";
import Form from "../../../components/ui_2nd/Form";
import Field from "../../../components/ui_2nd/Field";
import Button from "../../../components/ui_2nd/Button";
import Searchbar from "../../../components/ui_2nd/Searchbar";
import SplitPanel from "../../../components/ui_2nd/SplitPanel";
import Alert from "../../../components/ui_2nd/Alert";

import api from "../../../api/axios";
import PageHeader from "../../../components/ui_2nd/PageHeader";
import axios from "axios";


export default function Category() {

    // #region 1) -> useState

        // searchbar
        const [searchDatabase, setSearchDatabase] = useState('')
        // detect error
        const [isAlert, setIs_alert] = useState(false);
        // spinner
        const [spinner, setSpinner] = useState(false)
        // loading
        const [isLoading, setIsLoading] = useState(false)
        // crud
        const [crud, setCrud] = useState<'create'|'edit'|'view'>('create')
        // form
        const [formCategory, setForm_category] = useState(false)
        const [category, setCategory] = useState<Category_type>({
            id: 0,
            cat_name: ''
        });


    // #endregion


    // #region 2) --> useEffect
        // reset fieldname everytime form_category closed
        useEffect(() => {
            if(!formCategory) {
                setCategory ({
                    id: 0,
                    cat_name: ''
                })
            }
        }, [formCategory])
    //#endregion


    // #region 3) --> method

        // READ category
        useEffect(() => {
            const controller = new AbortController();
            fetchData_category(controller.signal)
            
            return () => controller.abort();
        }, [])

        // CREATE category
        const handleCreate_category = async () => {

            // loading
            setIsLoading(true)

            // CREATE data
            try {
                await api.post(`/category`, category);

                fetchData_category()
                setForm_category(false)
            }
            catch(error) {
                console.error('Error:', error); // use only to remove warning on vscode
                // console.error('Response status:', error.response?.data);
            }
            finally {
                setIsLoading(false)
            }
        }

        // UPDATE category
        const handleUpdate_category = async () => {

            // loading
            setIsLoading(true)

            // UPDATE data
            try {
                await api.put(`/category/${category.id}`, category);
                fetchData_category()
                setForm_category(false)
            }
            catch(error) {
                console.error('Error:', error); // use only to remove warning on vscode
                // console.error('Response status:', error.response?.data);
            }
            finally {
                setIsLoading(false)
            }
        }

        // DELETE category
        const handleDelete_category = async () => {
            
            // loading
            setIsLoading(true)

            // DELETE data
            try {
                await  api.delete(`/category/${category.id}`)

                fetchData_category()
                setIs_alert(false)

                // reset fieldname
                setForm_category(true)
                setTimeout(() => {
                    setForm_category(false)
                }, 0)
            }
            catch(error) {
                if (axios.isAxiosError(error)) {
                    if (!error.response?.data?.isDeleted) {
                        alert(error.response?.data?.message)
                    }
                }
                else {
                    console.error('Response status:', error)
                }
            }
            finally {
                setIsLoading(false)
            }
        }

    // #endregion


    // #region 4) --> database

        // fetch category
        const [databaseCategory, setDatabase_category] = useState<Category_type[]>([])
        const fetchData_category = useCallback((signal?: AbortSignal) => {
            
            // loading
            setSpinner(true)

            api.get(`/category`, {
                params: {

                },
                signal: signal
            })
            .then((response) => {
                // console.log('response  = ',response.data.data)
                setDatabase_category(response.data.data);
            })
            .catch((error) => {
                console.error('Error fetching:', error);
            })
            .finally(() => {
                if (!signal?.aborted) 
                    setSpinner(false);
            })
        }, []);

        // tableTitle
        const tableTitle_category: Column<Category_type>[] = [
            {
                key: "1",
                header: "Name",
                render: (row) => 
                    <span>{row.cat_name}</span>
            },
            
            {
                key: "",
                header: "Action",
                align: "center",
                render: (row) => (
                    <div className="flex gap-3">
                        <button onClick={() => { setCategory(row); setForm_category(true); setCrud('view') }} className="border border-blue-400 text-blue-400 hover:bg-blue-100 p-1 px-2 text-sm rounded-md cursor-pointer">
                            <Eye size={18}/>
                        </button>
                        <button onClick={() => { setCategory(row); setForm_category(true); setCrud('edit') }} className="border border-amber-400 text-amber-400 hover:bg-amber-100 p-1 px-2 text-sm rounded-md cursor-pointer">
                            <SquarePen size={18}/>
                        </button>
                        <button onClick={() => { setCategory(row); setIs_alert(true) }} className="border border-red-400 text-red-400 hover:bg-red-100 p-1 px-2 text-sm rounded-md cursor-pointer">
                            <Trash2 size={18}/>
                        </button>
                    </div>
                )
            },
        ];

    //#endregion


    //#region 5) --> searchbar
        const filteredCategory = databaseCategory.filter((data) => {
            const search = searchDatabase.toLowerCase().trim()

            return (
                data.cat_name?.toLowerCase().includes(search)
            )
        })
    //#endregion


    return (
        <div className="space-y-4 md:space-y-6">

            {/* Title */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                               
                {/* Page header */}
                <div className="-mb-6">
                    <PageHeader title="Category" description="Manage course categories"/>
                </div>
                
                <button disabled={spinner} onClick={()=> {setForm_category(true); setCrud('create')}} className={`flex items-center justify-center gap-2 px-4 py-2 bg-[#1e3a8a] text-white rounded-lg ${spinner? 'cursor-not-allowed' : 'cursor-pointer hover:bg-[#1e293b]'}`}>
                    <Plus className="w-4 h-4" />
                    Add Category
                </button>
            </div>

            <SplitPanel
                content_1={
                    <>
                    {/* Searchbar */}
                    <Grid>
                        <Searchbar value={searchDatabase} onChange={(e: any) => setSearchDatabase(e.target.value)} placeholder="Search by name."/>
                    </Grid>
                    </>
                }
                content_2={
                    <>
                    {/* Table */}
                    <Grid>
                        <Table fieldName={tableTitle_category} data={filteredCategory} loading={spinner} />
                    </Grid>
                    </>
                }
            />

            {/* Form */}
            <Form title={crud=='create'? 'Add Category':'Edit Category'} isOpen={formCategory} onClose={() => setForm_category(false)} width="max-w-md"
                
                footer={
                    <>
                        {crud != 'view' && (

                            <Button
                                label="Cancel"
                                className="w-24"
                                onClick={() => setForm_category(false)}
                                disabled={isLoading}
                            />
                        )}

                        {crud == 'create' ? (
                            <Button
                                label="Save"
                                className="w-24"
                                onClick={handleCreate_category}
                                disabled={isLoading || Object.values(category).some(value => value === "")}

                            />
                        ) :
                        crud == 'edit' ? (
                            <Button
                                label="Update"
                                className="w-24"
                                onClick={handleUpdate_category}
                                disabled={isLoading || Object.values(category).some(value => value === "")}

                            />
                        ) : (
                            <>
                            </>
                        )}

                    </>
                }
            >
                <div className="space-y-4">
                    <Field
                        label="Name"
                        placeholder="Enter name for category"
                        value={category.cat_name}
                        onChange={(e) => setCategory({ ...category, cat_name: e.target.value })}
                        disabled={crud == 'view'}
                    />
                </div>
            </Form>
            
            {/* Delete category */}
            <Alert
                open={isAlert}
                title="Delete this category?"
                description="This action can't be undone."
                isLoading={isLoading}
                confirmLabel="Delete"
                onCancel={() => setIs_alert(false)}
                onConfirm={() => {
                    // do your action here
                    handleDelete_category()
                }}
            />
        </div>
    );
}