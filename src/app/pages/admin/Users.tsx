import { Search, Filter, Plus, MoreVertical, X, Eye, SquarePen, Trash2 } from "lucide-react";
import { Badge } from "../../components/ui/badge";
import { useCallback, useEffect, useState } from "react";
import { User_type } from "../../interfaces/user";

import Table, { type Column } from "../../components/ui_2nd/Table";
import Grid from "../../components/ui_2nd/Grid";
import Form from "../../components/ui_2nd/Form";
import Field from "../../components/ui_2nd/Field";
import Button from "../../components/ui_2nd/Button";
import Searchbar from "../../components/ui_2nd/Searchbar";
import SplitPanel from "../../components/ui_2nd/SplitPanel";
import Alert from "../../components/ui_2nd/Alert";

import api from "../../api/axios";
import PageHeader from "../../components/ui_2nd/PageHeader";


export default function Users() {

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
        const [formUser, setForm_user] = useState(false)
        const [user, setUser] = useState<User_type>({
        id: 0,
        usr_role: 'user',
        usr_name: '',
        usr_phoneNo: '',
        usr_email: '',
        usr_company: '',
        usr_username: '',
        usr_password: '',
        usr_status: 'active',
        });


    // #endregion


    // #region 2) --> useEffect
        // reset fieldname everytime form_user closed
        useEffect(() => {
            if(!formUser) {
                console.log('hao')
                setUser ({
                    id: 0,
                    usr_role: 'user',
                    usr_name: '',
                    usr_phoneNo: '',
                    usr_email: '',
                    usr_company: '',
                    usr_username: '',
                    usr_password: '',
                    usr_status: 'active',
                })
            }
        }, [formUser])

        // check whether email is valid or not
        const isValidEmail = (email: string) => {
            return email === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
        };

    //#endregion


    // #region 3) --> method

        // READ user
        useEffect(() => {
            const controller = new AbortController();
            fetchData_user(controller.signal)
            
            return () => controller.abort();
        }, [])

        // CREATE user
        const handleCreate_user = async () => {

            // loading
            setIsLoading(true)

            // CREATE data
            try {
                await api.post(`/user`, user);

                fetchData_user()
                setForm_user(false)
            }
            catch(error) {
                console.error('Error:', error); // use only to remove warning on vscode
                // console.error('Response status:', error.response?.data);
            }
            finally {
                setIsLoading(false)
            }
        }

        // UPDATE user
        const handleUpdate_user = async () => {

            // loading
            setIsLoading(true)

            // UPDATE data
            try {
                await api.put(`/user/${user.id}`, user);
                fetchData_user()
                setForm_user(false)
            }
            catch(error) {
                console.error('Error:', error); // use only to remove warning on vscode
                // console.error('Response status:', error.response?.data);
            }
            finally {
                setIsLoading(false)
            }
        }

        // DELETE user
        const handleDelete_user = async () => {
            
            setIsLoading(true)

            // DELETE data
            try {
                await  api.delete(`/user/${user.id}`)

                fetchData_user()
                setIs_alert(false)

                // reset fieldname
                setForm_user(true)
                setTimeout(() => {
                    setForm_user(false)
                }, 0)
            }
            catch(error) {
                console.error('Error:', error); // use only to remove warning on vscode
                // console.error('Response status:', error.response?.data);
            }
            finally {
                setIsLoading(false)
            }
        }

    // #endregion


    // #region 4) --> database

        // fetch user
        const [databaseUser, setDatabase_user] = useState<User_type[]>([])
        const fetchData_user = useCallback((signal?: AbortSignal) => {
            
            // loading
            setSpinner(true)

            api.get(`/user`, {
                params: {

                },
                signal: signal
            })
            .then((response) => {
                // console.log('response  = ',response.data.data)
                setDatabase_user(response.data.data);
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
        const tableTitle_user: Column<User_type>[] = [
            
            {
                key: "0",
                header: "Role",
                render: (row) => (
                    <>
                        {row.usr_role == 'user' ? (
                            <span className="py-1 px-2 rounded-full bg-yellow-100 text-yellow-600">Learner</span>
                        ) : (
                            <span className="py-1 px-2 rounded-full bg-purple-100 text-purple-600">Admin</span>
                        )} 
                    </>
                )
            },
            {
                key: "1",
                header: "Name",
                render: (row) => 
                    <span>{row.usr_name}</span>
            },
            {
                key: "2",
                header: "Phone number",
                render: (row) => 
                    <span>{row.usr_phoneNo}</span>
            },
            {
                key: "3",
                header: "Email",
                render: (row) => 
                    <span>{row.usr_email}</span>
            },
            {
                key: "4",
                header: "Company",
                render: (row) => 
                    <span>{row.usr_company}</span>
            },
            {
                key: "5",
                header: "Status",
                render: (row) => (
                    <>
                        {row.usr_status == 'active' ? (
                            <span className="py-1 px-2 rounded-full bg-green-100 text-green-600">Active</span>
                        ) : (
                            <span className="py-1 px-2 rounded-full bg-slate-100 text-slate-600">Inactive</span>
                        )} 
                    </>
                )
            },
            
            {
                key: "",
                header: "Action",
                align: "center",
                render: (row) => (
                    <div className="flex gap-3">
                        <button onClick={() => { setUser(row); setForm_user(true); setCrud('view') }} className="border border-blue-400 text-blue-400 hover:bg-blue-100 p-1 px-2 text-sm rounded-md cursor-pointer">
                            <Eye size={18}/>
                        </button>
                        <button onClick={() => { setUser(row); setForm_user(true); setCrud('edit') }} className="border border-amber-400 text-amber-400 hover:bg-amber-100 p-1 px-2 text-sm rounded-md cursor-pointer">
                            <SquarePen size={18}/>
                        </button>
                        <button onClick={() => { setUser(row); setIs_alert(true) }} className="border border-red-400 text-red-400 hover:bg-red-100 p-1 px-2 text-sm rounded-md cursor-pointer">
                            <Trash2 size={18}/>
                        </button>
                    </div>
                )
            },
        ];

    //#endregion


    //#region 5) --> searchbar
        const filteredUser = databaseUser.filter((data) => {
            const search = searchDatabase.toLowerCase().trim()

            return (
                data.usr_name?.toLowerCase().includes(search) ||
                data.usr_phoneNo?.toLowerCase().includes(search) ||
                data.usr_email?.toLowerCase().includes(search) ||
                data.usr_company?.toLowerCase().includes(search) ||
                data.usr_status?.toLowerCase().includes(search)
            )
        })
    //#endregion


    return (
        <div className="space-y-4 md:space-y-6">

            {/* Title */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                               
                {/* Page header */}
                <div className="-mb-6">
                    <PageHeader title="Users" description="Manage employee accounts and permissions"/>
                </div>
                
                <button disabled={spinner} onClick={()=> {setForm_user(true); setCrud('create')}} className={`flex items-center justify-center gap-2 px-4 py-2 bg-[#1e3a8a] text-white rounded-lg ${spinner? 'cursor-not-allowed' : 'cursor-pointer hover:bg-[#1e293b]'}`}>
                    <Plus className="w-4 h-4" />
                    Add User
                </button>
            </div>

            <SplitPanel
                content_1={
                    <>
                    {/* Searchbar */}
                    <Grid>
                        <Searchbar value={searchDatabase} onChange={(e: any) => setSearchDatabase(e.target.value)} placeholder="Search by name, phone number, ...."/>
                    </Grid>
                    </>
                }
                content_2={
                    <>
                    {/* Table */}
                    <Grid>
                        <Table fieldName={tableTitle_user} data={filteredUser} loading={spinner} />
                    </Grid>
                    </>
                }
            />

            {/* Form */}
            <Form title={crud=='create'? 'Add User':'Edit User'} isOpen={formUser} onClose={() => setForm_user(false)} width="max-w-2xl"
                
                footer={
                    <>
                        {crud != 'view' && (
                            <Button
                                label="Cancel"
                                className="w-24"
                                onClick={() => setForm_user(false)}
                                disabled={isLoading}
                            />
                        )}

                        {crud == 'create' ? (
                            <Button
                                label="Save"
                                className="w-24"
                                onClick={handleCreate_user}
                                disabled={isLoading || !isValidEmail(user.usr_email) || Object.values(user).some(value => value === "")}

                            />
                        ) :
                        crud == 'edit' ? (
                            <Button
                                label="Update"
                                className="w-24"
                                onClick={handleUpdate_user}
                                disabled={isLoading || !isValidEmail(user.usr_email) || Object.values(user).some(value => value === "")}

                            />
                        ) : (
                            <>
                            </>
                        )}

                    </>
                }
            >
                <div className="space-y-4">
                    {/* for all role */}
                    <Grid className="md:grid-cols-2">
                        <Field
                            label="Name"
                            placeholder="Enter name"
                            value={user.usr_name}
                            onChange={(e) => setUser({ ...user, usr_name: e.target.value })}
                            disabled={crud == 'view'}
                        />
                        <Field
                            label="Company"
                            placeholder="Enter company"
                            value={user.usr_company}
                            onChange={(e) => setUser({ ...user, usr_company: e.target.value })}
                            disabled={crud == 'view'}
                        />
                    </Grid>

                    <Grid className="md:grid-cols-2">
                        <Field
                            label="Phone Number"
                            placeholder="Enter phone number"
                            value={user.usr_phoneNo}
                            onChange={(e) => setUser({ ...user, usr_phoneNo: e.target.value })}
                            disabled={crud == 'view'}
                        />

                        <Field
                            label="Email"
                            placeholder="Enter email"
                            value={user.usr_email}
                            onChange={(e) => setUser({ ...user, usr_email: e.target.value })}
                            disabled={crud == 'view'}
                        />
                        
                        {user.usr_email && !isValidEmail(user.usr_email) && (
                           <>
                                <div></div>
                                <p className="text-red-500 text-sm">
                                    Please enter a valid email address.
                                </p>
                            </>
                        )}
                    </Grid>

                    <Grid className="md:grid-cols-2">
                        <Field
                            label="Username"
                            placeholder="Enter username"
                            value={user.usr_username}
                            onChange={(e) => setUser({ ...user, usr_username: e.target.value })}
                            disabled={crud == 'view'}
                        />

                        <Field
                            label="Password"
                            placeholder="Enter password"
                            value={user.usr_password}
                            onChange={(e) => setUser({ ...user, usr_password: e.target.value })}
                            type="password"
                            disabled={crud == 'view'}
                        />
                    </Grid>

                    <Grid className="md:grid-cols-2">
                        <Field
                            label="Role"
                            placeholder="Enter role"
                            value={user.usr_role}
                            onChange={(e) => setUser({ ...user, usr_role: e.target.value })}
                            type="select"   
                            options={[
                                { label: 'Learner', value: 'user' },
                                { label: 'Admin', value: 'admin' },
                            ]}
                            disabled={crud == 'view'}
                        />
                        <Field
                            label="Status"
                            placeholder="Enter status"
                            value={user.usr_status}
                            onChange={(e) => setUser({ ...user, usr_status: e.target.value as 'active' | 'inactive' })}
                            type="select"   
                            options={[
                                { label: 'Active', value: 'active' },
                                { label: 'Inactive', value: 'inactive' },
                            ]}
                            disabled={crud == 'view'}
                        />
                    </Grid>

                </div>
            </Form>
            
            {/* Delete user */}
            <Alert
                open={isAlert}
                title="Delete this user?"
                description="This action can't be undone."
                isLoading={isLoading}
                confirmLabel="Delete"
                onCancel={() => setIs_alert(false)}
                onConfirm={() => {
                    // do your action here
                    handleDelete_user()
                }}
            />
        </div>
    );
}