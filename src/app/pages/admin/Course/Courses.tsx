import { Search, Filter, Plus, Clock, Users, X, FileText, BookOpen, Video, Upload, Trash2, Edit2, GripVertical, Globe, Landmark, Leaf, Gift, SquarePen, Eye } from "lucide-react";
import { Badge } from "../../../components/ui/badge";
import { useCallback, useEffect, useState } from "react";
import { Course_type } from "../../../interfaces/course";

const courses = [
  { id: 1, title: "Battery Replacement SOP", category: "Mandatory", duration: "20 mins", enrolled: 450, completion: 92, status: "Active", description: "Step-by-step battery installation & safety handling", modules: 4, videos: 6, quizzes: 3, instructor: "John Smith", lastUpdated: "2024-02-15" },
  { id: 2, title: "Emergency Jumpstart Procedures", category: "Field Critical", duration: "15 mins", enrolled: 380, completion: 88, status: "Active", description: "Safe jumpstart methods during roadside emergencies", modules: 3, videos: 5, quizzes: 2, instructor: "Sarah Williams", lastUpdated: "2024-02-10" },
  { id: 3, title: "Battery vs Alternator Diagnosis", category: "Advanced", duration: "25 mins", enrolled: 290, completion: 75, status: "Active", description: "Identify root cause of vehicle starting issues", modules: 5, videos: 8, quizzes: 4, instructor: "Michael Chen", lastUpdated: "2024-02-20" },
  { id: 4, title: "Roadside Assistance Protocol", category: "Mandatory", duration: "30 mins", enrolled: 520, completion: 95, status: "Active", description: "End-to-end SOP from customer arrival to job completion", modules: 6, videos: 9, quizzes: 5, instructor: "Emily Rodriguez", lastUpdated: "2024-02-05" },
  { id: 5, title: "Customer Handling & Upselling", category: "Skills", duration: "15 mins", enrolled: 340, completion: 82, status: "Active", description: "Handling stressed customers + upsell premium batteries", modules: 4, videos: 6, quizzes: 3, instructor: "David Kim", lastUpdated: "2024-02-18" },
];

import Table, { type Column } from "../../../components/ui_2nd/Table";
import Grid from "../../../components/ui_2nd/Grid";
import Form from "../../../components/ui_2nd/Form";
import Field from "../../../components/ui_2nd/Field";
import Button from "../../../components/ui_2nd/Button";
import Searchbar from "../../../components/ui_2nd/Searchbar";
import SplitPanel from "../../../components/ui_2nd/SplitPanel";
import Alert from "../../../components/ui_2nd/Alert";

import api, { api_file_newTab } from "../../../api/axios";

import { File_type } from "../../../interfaces/file";
import PageHeader from "../../../components/ui_2nd/PageHeader";
import { Category_type } from "../../../interfaces/category";

export default function Courses() {
  
    // #region 1) --> useState
        // searchbar
        const [searchDatabase, setSearchDatabase] = useState('')
        // detect
        const [isAlert, setIs_alert] = useState(false);
        const [typeAlert, setType_alert] = useState<'course' | 'file' | 'publish'>('course');
        // spinner
        const [spinner, setSpinner] = useState(false)
        // loadin
        const [isLoading, setIsLoading] = useState(false)
        // crud
        const [crud, setCrud] = useState<'create'|'edit'|'view'>('create')
        // form
        const [formCourse, setForm_course] = useState(false)
        const [course, setCourse] = useState<Course_type>({
        id: 0,
        crs_title: "",
        crs_code: "1",
        crs_cat_id: 0,
        crs_description: "",
        crs_thumbnail: null,
        crs_type: "free",
        crs_price: 0,
        crs_duration: 1,
        crs_status: "active",
        crs_isAssessment: 0,
        crs_isPublish: 0
        });
        const [previewImage, setPreview_image] = useState<string | null>(null);

        const [formFile, setForm_file] = useState(false)
        const [selectedFile, setSelected_file] = useState<File | null>(null);
        const [file, setFile] = useState<File_type>({
            id: 0,
            fil_crs_id: 0,

            fil_file: null,
            fil_order: 1,
            fil_title: "",
            fil_description: "",
            fil_type: "pdf",
            fil_size: 0,
            fil_duration: 0,
            fil_isRequired: 1,
            fil_status: "active",
        });

    // #endregion
    

    // #region 2) --> useEffect
        // reset fieldname everytime 'form' closed
        useEffect(() => {
            if(!formCourse) {
                setCourse ({
                    id: 0,
                    crs_title: "",
                    crs_code: "1",
                    crs_cat_id: databaseCategory[0]?.id || 0,
                    crs_description: "",
                    crs_thumbnail: null,
                    crs_type: "free",
                    crs_price: 0,
                    crs_duration: 1,
                    crs_status: "active",
                    crs_isAssessment: 0,
                    crs_isPublish: 0
                })
                setPreview_image(null)
            }
        }, [formCourse])
        useEffect(() => {
            if(!formFile) {
                setFile ({
                    id: 0,
                    fil_crs_id: 0,

                    fil_file: null,
                    fil_order: 1,
                    fil_title: "",
                    fil_description: "",
                    fil_type: "pdf",
                    fil_size: 0,
                    fil_duration: 0,
                    fil_isRequired: 1,
                    fil_status: "active",
                })
                setSelected_file(null)
            }
        }, [formFile])

        // rest price to 0 if 'crs_type == free'
        useEffect(() => {
            if(course.crs_type == 'free') {
                setCourse((prev) => ({
                    ...prev,
                    crs_price: 0,
                }))
            }
            else if(course.crs_type == 'paid') {
                setCourse((prev) => ({
                    ...prev,
                    crs_isAssessment: 1
                }))
            }
        },[course.crs_type])

    //#endregion


    // #region 3) --> method

        // READ course
        useEffect(() => {
            
            const controller = new AbortController();
            fetchData_course(controller.signal)
            fetchData_category(controller.signal)
            
            return () => controller.abort();
        }, [])

        // #region a) -> Course

            const handleCreate_course = async () => {
                // loading
                setIsLoading(true)

                // CREATE data
                try {
                    const formData = new FormData();

                    formData.append('crs_title', course.crs_title);
                    formData.append('crs_code', course.crs_code);
                    formData.append('crs_cat_id', String(course.crs_cat_id));
                    formData.append('crs_description', course.crs_description);

                    formData.append('crs_thumbnail', course.crs_thumbnail!);

                    formData.append('crs_type', course.crs_type);
                    formData.append('crs_price', String(course.crs_price));
                    formData.append('crs_duration', String(course.crs_duration));
                    formData.append('crs_status', course.crs_status);
                    formData.append('crs_isAssessment', String(course.crs_isAssessment));
                    formData.append('crs_isPublish', String(course.crs_isPublish));

                    await api.post('/course', formData);
                    // await api.post(`/course`, course);

                    fetchData_course()
                    setForm_course(false)
                }
                catch(error) {
                    console.error('Error:', error); // use only to remove warning on vscode
                    // console.error('Response status:', error.response?.data);
                }
                finally {
                    setIsLoading(false)
                }
            }
            const handleUpdate_course = async (type: 'publish' | 'course') => {
                        
                // loading
                setIsLoading(true)

                // update data
                let isPublish = 0
                if(type == 'publish')
                    isPublish = 1
                else
                    isPublish = 0

                // CREATE data
                try {
                    const formData = new FormData();

                        formData.append('crs_title', course.crs_title);
                        formData.append('crs_code', course.crs_code);
                        formData.append('crs_cat_id', String(course.crs_cat_id));
                        formData.append('crs_description', course.crs_description);
                        formData.append('crs_type', course.crs_type);
                        formData.append('crs_price', String(course.crs_price));
                        formData.append('crs_duration', String(course.crs_duration));
                        formData.append('crs_status', course.crs_status);
                        formData.append('crs_isAssessment', String(course.crs_isAssessment));
                        formData.append('crs_isPublish', String(isPublish));
                    
                        // Only upload if user selected a new file
                        if (previewImage) {
                            formData.append('crs_thumbnail', course.crs_thumbnail!);
                        }
                        formData.append('_method', 'PUT');
                        await api.post(`/course/${course.id}`, formData);

                    // await api.post(`/course`, course);

                    fetchData_course()
                    setForm_course(false)
                    setIs_alert(false)
                }
                catch(error) {
                    console.error('Error:', error); // use only to remove warning on vscode
                    // console.error('Response status:', error.response?.data);
                }
                finally {
                    setIsLoading(false)
                }
            }
            const handleDelete_course = async () => {
                // loading
                setIsLoading(true)

                // DELETE data
                try {
                    await  api.delete(`/course/${course.id}`)

                    fetchData_course()
                    setIs_alert(false)

                    // reset fieldname
                    setForm_course(true)
                    setTimeout(() => {
                        setForm_course(false)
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


        // #region b) -> File
        const handleFileChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
            const selectedFile = (e.target as HTMLInputElement).files?.[0];

            if (selectedFile) {

                // a. check size first
                const MAX_SIZE = 500 * 1024 * 1024; // 500 MB
                if (selectedFile.size > MAX_SIZE) {
                    alert("File size cannot exceed 500 MB.");
                    e.target.value = "";
                    return;
                }

                // b. proceed
                const fileName = selectedFile.name.substring(0, selectedFile.name.lastIndexOf('.'));
                const fileType = selectedFile.type.startsWith("video/") ? "video" : "pdf";
                setSelected_file(selectedFile);
                setFile((prev) => ({
                    ...prev,
                    fil_file: selectedFile,
                    fil_title: fileName,
                    fil_size: selectedFile.size,
                    fil_duration: 0,
                    fil_type: fileType,
                }));

                if (fileType === "video") {
                    const video = document.createElement("video");
                    const url = URL.createObjectURL(selectedFile);

                    video.preload = "metadata";
                    video.src = url;

                    video.onloadedmetadata = () => {
                        setFile((prev) => ({
                            ...prev,
                            fil_duration: Math.floor(video.duration)
                        }));

                        URL.revokeObjectURL(url);
                    };

                    video.onerror = () => {
                        URL.revokeObjectURL(url);
                    };
                }
            }
        };

        const handleCreate_file = async () => {
            // loading
            setIsLoading(true)

            // CREATE data
            try {
                    // console.log('file = ',file)
                    const formData = new FormData();

                    formData.append('fil_crs_id', String(file.fil_crs_id));
                    formData.append('fil_file', file.fil_file!);
                    formData.append('fil_order', String(file.fil_order));
                    formData.append('fil_title', file.fil_title);
                    formData.append('fil_description', file.fil_description);
                    formData.append('fil_type', file.fil_type);
                    formData.append('fil_size', String(file.fil_size));
                    formData.append('fil_duration', String(file.fil_duration));
                    formData.append('fil_isRequired', String(file.fil_isRequired));
                    formData.append('fil_status', file.fil_status);
                    
                    // formData.forEach((value, key) => {
                    //     console.log(key, value);
                    // });
                    await api.post('/file', formData);

                fetchData_course()
                setForm_file(false)
            }
            catch(error) {
                console.error('Error:', error); // use only to remove warning on vscode
                //   console.error('Response status:', error.response?.data);
            }
            finally {
                setIsLoading(false)
            }
        }
        const handleUpdate_file = async () => {
            // loading
            setIsLoading(true)

            // Update data
            try {
                    // console.log('file = ',file)
                    const formData = new FormData();

                    formData.append('fil_crs_id', String(file.fil_crs_id));
                    formData.append('fil_order', String(file.fil_order));
                    formData.append('fil_title', file.fil_title);
                    formData.append('fil_description', file.fil_description);
                    formData.append('fil_type', file.fil_type);
                    formData.append('fil_size', String(file.fil_size));
                    formData.append('fil_duration', String(file.fil_duration));
                    formData.append('fil_isRequired', String(file.fil_isRequired));
                    formData.append('fil_status', file.fil_status);
                    
                    // Only upload if user selected a new file
                    if (selectedFile) {
                        formData.append('fil_file', selectedFile);
                    }

                    formData.append('_method', 'PUT');
                    await api.post(`/file/${file.id}`, formData);
                    
                    // formData.forEach((value, key) => {
                    //   if(key == 'fil_file')
                    //       console.log(key, value);
                    // });
                    // await api.put(`/file/${file.id}`, formData);

                fetchData_course()
                setForm_file(false)
            }
            catch(error) {
                console.error('Error:', error); // use only to remove warning on vscode
                //   console.error('Response status:', error.response?.data);
            }
            finally {
                setIsLoading(false)
            }
        }
        const handleDelete_file = async () => {

            // loading
            setIsLoading(true)

            // DELETE data
            try {
                await  api.delete(`/file/${file.id}`)

                fetchData_course()
                setIs_alert(false)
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


    // #endregion


    // #region 4) --> database

        // a. fetch course
        const [databaseCourse, setDatabase_course] = useState<Course_type[]>([])
        const fetchData_course = useCallback((signal?: AbortSignal) => {
            
            // loading
            setSpinner(true)

            api.get(`/course`, {
                params: {
                switch: 'admin',
                },
                signal: signal
            })
            .then((response) => {
                console.log('response  = ',response.data.data)
                setDatabase_course(response.data.data);
            })
            .catch((error) => {
                console.error('Error fetching:', error);
            })
            .finally(() => {
                    if (!signal?.aborted) 
                        setSpinner(false);
            })
        }, []);
        
        // b. fetch category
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
                setCourse((prev) => ({
                    ...prev,
                    crs_cat_id: response.data.data[0].id
                }))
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
        const tableTitle_course: Column<Course_type>[] = [
            {
                key: "1",
                header: "Title",
                render: (row) => 
                <span>{row.crs_title}</span>
            },
            {
                key: "2",
                header: "Code",
                render: (row) => 
                <span>{row.crs_code}</span>
            },
            {
                key: "3",
                header: "Category",
                render: (row) => 
                <span>{row.category?.cat_name}</span>
            },
            {
                key: "4",
                header: "Duration (minute)",
                render: (row) => 
                <span>{row.crs_duration}</span>
            },
            {
                key: "5",
                header: "Price",
                render: (row) => (
                <>
                    {row.crs_type == 'free' ? (
                    <span className="py-1 px-2 rounded-full bg-green-100 text-green-600">Free plan</span>
                    ) : (
                    <span>{`RM${Number(row.crs_price || 0).toLocaleString('en-MY', { minimumFractionDigits: 2 })}`}</span>
                    )} 
                </>
                )
            },
            {
                key: "6",
                header: "Status",
                render: (row) => (
                <>
                    {row.crs_status == 'active' ? (
                        <span className="py-1 px-2 rounded-full bg-green-100 text-green-600">Active</span>
                    ) : (
                        <span className="py-1 px-2 rounded-full bg-slate-100 text-slate-600">Inactive</span>
                    )} 
                </>
                )
            }, 
            {
                key: "7",
                header: "Publish",
                render: (row) => (
                <>
                    {row.crs_isPublish == 1 ? (
                        <span className="py-1 px-2 rounded-full bg-green-100 text-green-600">Published</span>
                    ) : (
                        <div className="flex justify-center">
                            <div className="flex items-center border border-border rounded-md overflow-hidden bg-slate-100">
                                <button className="px-3 py-1 bg-slate-100 text-sm">
                                    Draft
                                </button>
                                <button onClick={(e)=> { e.stopPropagation(); setCourse(row); setIs_alert(true); setType_alert('publish') }} className="px-3 py-1 bg-primary text-white hover:opacity-70 transition-opacity font-bold cursor-pointer">
                                    +
                                </button>
                            </div>
                        </div>
                    )} 
                </>
                )
            }, 
            {
                key: "8",
                header: "Display",
                align: "center",
                render: (row) => (
                <div className="flex gap-3">
                    <a
                        href={`${api_file_newTab}/${row.crs_thumbnail}`}
                        onClick={(e) => e.stopPropagation()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 border border-blue-400 text-blue-400 hover:bg-blue-100 font-medium p-1 px-2 text-sm rounded-md cursor-pointer"
                    >
                        {/* View Material */}
                        View Thumbnail
                    </a>
                    <button onClick={(e) => { e.stopPropagation(); setFile((prev) => ({ ...prev, fil_crs_id: row.id })); setForm_file(true); setCrud('create') }} className={`cursor-pointer border border-blue-400 text-blue-400 hover:bg-blue-100 inline-flex items-center gap-1 p-1 px-2 text-sm rounded-md`}>
                        {/* <Plus/>  */}
                        Add Material
                    </button>
                </div>
                )
            },
            {
                key: "",
                header: "Action",
                align: "center",
                render: (row) => (
                    <div className="flex gap-3">
                        <button onClick={(e) => {  e.stopPropagation(); setCourse(row); setForm_course(true); setCrud('view') }} className="cursor-pointer border border-blue-400 text-blue-400 hover:bg-blue-100 p-1 px-2 text-sm rounded-md">
                            {/* View */}
                            <Eye size={18}/>
                        </button>
                        <button onClick={(e) => {  e.stopPropagation(); setCourse(row); setForm_course(true); setCrud('edit') }} disabled={row.crs_isPublish == 1} className={`${row.crs_isPublish==1? 'cursor-not-allowed border border-gray-400 text-gray-400' : ' cursor-pointer border border-amber-400 text-amber-400 hover:bg-amber-100'} p-1 px-2 text-sm rounded-md`}>
                            {/* Edit */}
                            <SquarePen size={18}/>
                        </button>
                        <button onClick={(e) => {  e.stopPropagation(); setCourse(row); setIs_alert(true); setType_alert('course') }} disabled={row.crs_isPublish == 1} className={`${row.crs_isPublish==1? 'cursor-not-allowed border border-gray-400 text-gray-400' : ' cursor-pointer border border-red-400 text-red-400 hover:bg-red-100'} p-1 px-2 text-sm rounded-md`}>
                            {/* Delete */}
                            <Trash2 size={18}/>
                        </button>
                    </div>
                )
            },
        ];
        const tableTitle_file: Column<File_type>[] = [
            {
                key: "1",
                header: "Title",
                render: (row) => 
                <span>{row.fil_title}</span>
            },
            {
                key: "2",
                header: "Size",
                render: (row) => 
                <span>{row.fil_size ? `${(row.fil_size / (1024 * 1024)).toFixed(2)} MB` : "" }</span>
            },
            {
                key: "3",
                header: "Duration",
                render: (row) => 
                <span>{ row.fil_type == 'video' ? `${Math.floor(row.fil_duration / 60)} minute ${row.fil_duration % 60} second`: "-" }</span>
            },
            {
                key: "4",
                header: "Status",
                render: (row) => (
                    <>
                        {row.fil_status == 'active' ? (
                            <span className="py-1 px-2 rounded-full bg-green-100 text-green-600">Active</span>
                        ) : (
                            <span className="py-1 px-2 rounded-full bg-slate-100 text-slate-600">Inactive</span>
                        )} 
                    </>
                )
            },
            {
                key: "5",
                header: "Required",
                render: (row) => (
                    <>
                        {row.fil_isRequired ? (
                            <span className="py-1 px-2 rounded-full bg-green-100 text-green-600">Required</span>
                        ) : (
                            <span className="py-1 px-2 rounded-full bg-slate-100 text-slate-600">Not required</span>
                        )} 
                    </>
                )
            },
            {
                key: "6",
                header: "Type",
                render: (row) => (
                    <>
                        {row.fil_type == 'pdf' ? (
                            <span className="py-1 px-2 rounded-full bg-amber-100 text-amber-600">PDF</span>
                        ) : (
                            <span className="py-1 px-2 rounded-full bg-purple-100 text-purple-600">Video</span>
                        )} 
                    </>
                )
            },
            {
                key: "7",
                header: "Display",
                align: "center",
                render: (row) => (
                    <a
                        href={`${api_file_newTab}/${row.fil_file}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block border border-blue-400 text-blue-400 hover:bg-blue-100 font-medium p-1 px-2 text-sm rounded-md cursor-pointer"
                    >
                        View Material
                    </a>
                ),
            },
            {
                key: "action",
                header: "Action",
                align: "center",
                render: (row) => (
                <div className="flex justify-center gap-3">
                    <button onClick={(e) => {  e.stopPropagation(); setFile(row); setForm_file(true); setCrud('view') }} className="cursor-pointer border border-blue-400 text-blue-400 hover:bg-blue-100 p-1 px-2 text-sm rounded-md">
                        {/* View */}
                        <Eye size={18}/>
                    </button>
                    <button onClick={(e) => {  e.stopPropagation(); setFile(row); setForm_file(true); setCrud('edit') }} disabled={row.course?.crs_isPublish == 1} className={`${row.course?.crs_isPublish==1? 'cursor-not-allowed border border-gray-400 text-gray-400' : ' cursor-pointer border border-amber-400 text-amber-400 hover:bg-amber-100'} p-1 px-2 text-sm rounded-md`}>
                        {/* Edit */}
                        <SquarePen size={18}/>
                    </button>
                    <button onClick={(e) => {  e.stopPropagation(); setFile(row); setIs_alert(true); setType_alert('file') }} disabled={row.course?.crs_isPublish == 1} className={`${row.course?.crs_isPublish==1? 'cursor-not-allowed border border-gray-400 text-gray-400' : ' cursor-pointer border border-red-400 text-red-400 hover:bg-red-100'} p-1 px-2 text-sm rounded-md`}>
                        {/* Delete */}
                        <Trash2 size={18}/>
                    </button>
                </div>
                ),
            },
        ];

    //#endregion

    
    // #region 5) --> searchbar
        const filteredCourse = databaseCourse.filter((data) => {
            const search = searchDatabase.toLowerCase().trim()

            return (
                data.crs_title.toLowerCase().includes(search) ||
                data.crs_type.toLowerCase().includes(search) ||
                String(data.crs_duration).toLowerCase().includes(search) ||
                String(data.crs_price).toLowerCase().includes(search) ||
                data.crs_status.toLowerCase().includes(search) ||
                data.crs_code.toLowerCase().includes(search) ||
                data.category?.cat_name.toLowerCase().includes(search)
            )
        })
    //#endregion

  
    return (
        <div className="space-y-6">

            {/* Header */}
            <div className="flex items-center justify-between">
               
                {/* Page header */}
                <div className="-mb-6">
                    <PageHeader title="Courses" description="Manage training courses and content"/>
                </div>
                
                {/* <button className="flex items-center gap-2 px-4 py-2 bg-[#1e3a8a] text-white rounded-lg hover:bg-[#1e293b]" onClick={() => setShowAddCourseModal(true)}> */}
                <button disabled={spinner} onClick={()=> {setForm_course(true); setCrud('create')}}  className={`flex items-center justify-center gap-2 px-4 py-2 bg-[#1e3a8a] text-white rounded-lg ${spinner? 'cursor-not-allowed' : 'cursor-pointer hover:bg-[#1e293b]'}`}>
                    <Plus className="w-4 h-4" />
                    Add Course
                </button>
            </div>

            {/* Table */}
            <SplitPanel
                content_1={
                    <>
                    {/* Searchbar */}
                    <Grid>
                        <Searchbar value={searchDatabase} onChange={(e: any) => setSearchDatabase(e.target.value)} placeholder="Search by title, duration, price ...."/>
                    </Grid>
                    </>
                }
                content_2={
                    <>
                    {/* Table */}
                    <Grid>
                        <Table fieldName={tableTitle_course} data={filteredCourse} loading={spinner}
                            expandable expandableKey={(row) => row.id}
                            expandedContent={(row) => (
                                <div className="space-y-3">
                                    <Table fieldName={tableTitle_file} data={row.files ?? []} emptyText="No materials added yet" />
                                </div>
                            )}
                        />
                    </Grid>
                    </>
                }
            />

            {/* Form */} {/* Course */}
            <Form title={crud=='create'? 'Add Course':'Edit Course'} isOpen={formCourse} onClose={() => setForm_course(false)} width="max-w-2xl"
                
                footer={
                    <>
                        {crud != 'view' && (
                            <Button
                                label="Cancel"
                                className="w-24"
                                onClick={() => setForm_course(false)}
                                disabled={isLoading}
                            />
                        )}

                        {crud == 'create' ? (
                            <Button
                                label="Save"
                                className="w-24"
                                onClick={handleCreate_course}
                                disabled={isLoading || Object.values(course).some(value => value === "")}

                            />
                        ) : 
                        crud == 'edit' ? (
                            <Button
                                label="Update"
                                className="w-24"
                                onClick={() => handleUpdate_course('course')}
                                disabled={isLoading || Object.values(course).some(value => value === "")}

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
                            label="Upload Thumbnail (JPG, JPEG)"
                            type="file"
                            accept=".jpg,.jpeg"
                            onChange={(e) => {
                                const file = (e.target as HTMLInputElement).files?.[0];
                                if (file) {
                                    setPreview_image(URL.createObjectURL(file));
                                    setCourse({  ...course, crs_thumbnail: file });
                                }
                            }}
                            required
                            disabled={crud == 'view'}
                        />
                        <Field
                            label="Title"
                            placeholder="Enter a title"
                            value={course.crs_title}
                            onChange={(e) => setCourse({ ...course, crs_title: e.target.value })}
                            disabled={crud == 'view'}
                        />
                        {previewImage && (
                            <div className="mt-3">
                                <img
                                    src={previewImage}
                                    alt="Poster preview"
                                    className="object-cover rounded-lg border"
                                />
                            </div>
                        )}
                    </Grid>

                    <Grid className="md:grid-cols-1">
                        <Field
                            label="Description"
                            placeholder="Click ENTER for 'bullet point'"
                            value={course.crs_description}
                            onChange={(e) => setCourse({ ...course, crs_description: e.target.value })}
                            type="textarea"
                            disabled={crud == 'view'}
                        />
                    </Grid>

                    <Grid className="md:grid-cols-2">

                        <Field
                            label="Assessment Requirement"
                            placeholder="Select assessment requirement"
                            value={course.crs_isAssessment}
                            onChange={(e) => setCourse({ ...course, crs_isAssessment: Number(e.target.value) })}
                            type="select"
                            options={[
                                { label: 'Yes', value: 1 },
                                { label: 'No', value: 0 },
                            ]}
                            disabled={crud == 'view' || course.crs_type == 'paid'}
                        />
                        <Field
                            label="Category"
                            placeholder="Select a category"
                            value={course.crs_cat_id}
                            onChange={(e) => setCourse({ ...course, crs_cat_id: Number(e.target.value) })}
                            type="select"
                            options={
                                databaseCategory?.map((item: Category_type) => ({
                                    label: item.cat_name,
                                    value: item.id
                                }))
                            }
                            disabled={crud == 'view'}
                        />
                        <Field
                            label="Price (RM)"
                            placeholder="Enter price"
                            value={course?.crs_price || 0}
                            onChange={(e) => setCourse({ ...course, crs_price: Number(e.target.value) })}
                            type="number"
                            disabled={crud == 'view' || course.crs_type == 'free'}
                        />
                        <Field
                            label="Duration (Hours)"
                            placeholder="Enter duration"
                            value={course?.crs_duration || 0}
                            onChange={(e) => setCourse({ ...course, crs_duration: Number(e.target.value) })}
                            type="number"
                            disabled={crud == 'view'}
                        />

                        <Field
                            label="Type"
                            placeholder="Enter version"
                            value={course.crs_type}
                            onChange={(e) => setCourse({ ...course, crs_type: e.target.value as 'paid' | 'free' })}
                            type="select"
                            options={[
                                { label: 'Free', value: 'free' },
                                { label: 'Paid', value: 'paid' },
                            ]}
                            disabled={crud == 'view'}
                        />
                        <Field
                            label="Status"
                            placeholder="Enter status"
                            value={course.crs_status}
                            onChange={(e) => setCourse({ ...course, crs_status: e.target.value as 'active' | 'inactive' })}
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
            
            {/* Form */} {/* File */}
            <Form title={crud=='create'? 'Add Video/PDF':'Edit Video/PDF'} isOpen={formFile} onClose={() => setForm_file(false)} width="max-w-2xl"
                
                footer={
                    <>
                        {crud != 'view' && (
                            <Button
                                label="Cancel"
                                className="w-24"
                                onClick={() => setForm_course(false)}
                                disabled={isLoading}
                            />
                        )}

                        {crud == 'create' ? (
                            <Button
                                label="Save"
                                className="w-24"
                                onClick={handleCreate_file}
                                disabled={isLoading || Object.values(file).some(value => value === "")}

                            />
                        ) :
                        crud == 'edit' ? (

                            <Button
                                label="Update"
                                className="w-24"
                                onClick={handleUpdate_file}
                                disabled={isLoading || Object.values(file).some(value => value === "")}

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
                        label="Upload File (PDF, MP4)"
                        type="file"
                        // accept=".pdf,video/*"
                        accept=".pdf,.mp4"
                        onChange={handleFileChange}
                        required
                        disabled={crud == 'view'}
                    />

                    <Field
                        label="Title"
                        placeholder="Enter title"
                        value={file.fil_title}
                        onChange={(e) => setFile({ ...file, fil_title: e.target.value })}
                        disabled={crud == 'view'}
                    />
                    </Grid>
                    <Field
                        label="Description"
                        placeholder="Enter description"
                        value={file.fil_description}
                        onChange={(e) => setFile({ ...file, fil_description: e.target.value })}
                        type="textarea"
                        disabled={crud == 'view'}
                    />
                    <Grid className="md:grid-cols-2">
                    <Field
                        label="Size"
                        placeholder="Video size"
                        value={ file.fil_size ? `${(file.fil_size / (1024 * 1024)).toFixed(2)} MB` : "" }
                        // onChange={}
                        disabled
                    />
                    <Field
                        label="Duration"
                        placeholder="Enter duration"
                        value={ file.fil_duration ? `${Math.floor(file.fil_duration / 60)} minute ${file.fil_duration % 60} second`: "" }
                        // onChange={}
                        disabled
                    />
                    </Grid>

                    {/* <Field
                        label="Required"
                        placeholder="Set requiry status"
                        value={file.fil_isRequired}
                        onChange={(e) => setFile({ ...file, fil_isRequired: Number(e.target.value) })}
                        type="select"   
                        options={[
                            { label: 'Yes', value: 1 },
                            { label: 'No',  value: 0 },
                        ]}
                    /> */}
                    <Field
                        label="Status"
                        placeholder="Enter status"
                        value={file.fil_status}
                        onChange={(e) => setFile({ ...file, fil_status: e.target.value })}
                        type="select"   
                        options={[
                            { label: 'Active', value: 'active' },
                            { label: 'Inactive', value: 'inactive' },
                        ]}
                        disabled={crud == 'view'}
                    />
                </div>
            </Form>

            {/* Delete file */}
            <Alert
                open={isAlert}
                title={`${typeAlert == 'publish'? 'Publish this course' : typeAlert == 'course'? 'Delete this course?' : 'Delete this file?'} `}
                description={`${typeAlert =='publish'? 'After publish, you cannot edit or delete anything related to this course' : "This action can't be undone."}`}
                isLoading={isLoading}
                confirmLabel={`${typeAlert == 'publish'? 'Publish' : 'Delete'}`}
                onCancel={() => setIs_alert(false)}
                onConfirm={() => {
                    // do your action here
                    if(typeAlert == 'publish') 
                        handleUpdate_course('publish')
                    else if(typeAlert == 'course')
                        handleDelete_course()
                    else if(typeAlert == 'file')
                        handleDelete_file()
                }}
            />

        </div>
    );
}