"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Building2, Users, Briefcase, FileText, Upload, X, FileIcon, DollarSign, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { leadSchema, LeadFormValues } from "@/schemas/lead";
import { useI18n } from "@/lib/i18n/I18nContext";
import { api } from "@/lib/api";
import { RichTextEditor } from "@/components/RichTextEditor";
import { CustomerDialog } from "@/app/customers/components/CustomerDialog";
import { VendorDialog } from "@/app/settings/vendors/components/VendorDialog";

const STORAGE_KEY = "opportunity_form_draft";
const BUSINESS_TYPE_OPTIONS = [
    { value: "PROJECT_DEVELOPMENT", labelKey: "options.businessType.PROJECT_DEVELOPMENT" },
    { value: "OUTSOURCING", labelKey: "options.businessType.OUTSOURCING" },
    { value: "PRODUCT_SALES", labelKey: "options.businessType.PRODUCT_SALES" },
    { value: "CONSULTING", labelKey: "options.businessType.CONSULTING" },
    { value: "OTHER", labelKey: "options.businessType.OTHER" },
];
const SOURCE_OPTIONS = [
    { value: "referral", label: "瀹㈡埛鎺ㄨ崘" },
    { value: "vendor_referral", label: "鍘傚晢鎺ㄨ崘" },
    { value: "bidding_website", label: "鎷涙姇鏍囩綉绔?" },
    { value: "partner", label: "鍚堜綔浼欎即" },
];

export default function NewOpportunityPage() {
    const { t } = useI18n();
    const router = useRouter();
    const searchParams = useSearchParams();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [activeTab, setActiveTab] = useState("customer");
    const [selectedSource, setSelectedSource] = useState("");
    const [selectedBusinessType, setSelectedBusinessType] = useState("");
    const [richDescription, setRichDescription] = useState("");
    const [pendingFiles, setPendingFiles] = useState<File[]>([]);
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const splitBilingualLabel = (label: string) => {
        const englishStart = label.search(/[A-Za-z]/);
        if (englishStart > 0) {
            return {
                primary: label.slice(0, englishStart).trim(),
                secondary: label.slice(englishStart).trim(),
            };
        }
        return { primary: label, secondary: "" };
    };

    // Customer selection state
    const [customers, setCustomers] = useState<any[]>([]);
    const [selectedCustomerId, setSelectedCustomerId] = useState<string>("");
    const [isNewCustomer, setIsNewCustomer] = useState(false);
    const [customerDialogOpen, setCustomerDialogOpen] = useState(false);
    const [vendorDialogOpen, setVendorDialogOpen] = useState(false);

    // Vendor selection state
    const [vendors, setVendors] = useState<any[]>([]);
    const [selectedVendorIds, setSelectedVendorIds] = useState<string[]>([]);

    // Users selection state
    const [users, setUsers] = useState<any[]>([]);

    // Fetch customers, vendors, and users on mount
    useEffect(() => {
        api.get("/customers").then(setCustomers).catch(console.error);
        api.get("/vendors").then(setVendors).catch(console.error);
        api.get("/users").then(setUsers).catch(console.error);
    }, []);

    // Handle customerId from URL (after creating new customer)
    useEffect(() => {
        const customerIdFromUrl = searchParams.get('customerId');
        if (customerIdFromUrl && customers.length > 0) {
            setSelectedCustomerId(customerIdFromUrl);
            setIsNewCustomer(false); // Switch to "select existing customer" mode
            
            // Find the customer data and populate the form
            const customer = customers.find(c => c.id === customerIdFromUrl);
            if (customer) {
                form.setValue('companyName', customer.companyName);
                form.setValue('industry', customer.industry || '');
                form.setValue('companySize', customer.companySize || '');
                form.setValue('contactName', customer.contactName || '');
                form.setValue('contactTitle', customer.contactTitle || '');
                form.setValue('contactPhone', customer.contactPhone || '');
                form.setValue('contactEmail', customer.contactEmail || '');
            }
        }
    }, [searchParams, customers, form]);

    // Handle new customer creation success
    const handleCustomerSuccess = (newCustomer: any) => {
        // Refresh customers list
        setCustomers(prev => [...prev, newCustomer]);
        // Select the new customer
        setSelectedCustomerId(newCustomer.id);
        setIsNewCustomer(false);
        // Populate form with customer data
        form.setValue('companyName', newCustomer.companyName);
        form.setValue('industry', newCustomer.industry || '');
        form.setValue('companySize', newCustomer.companySize || '');
        form.setValue('contactName', newCustomer.contactName || '');
        form.setValue('contactTitle', newCustomer.contactTitle || '');
        form.setValue('contactPhone', newCustomer.contactPhone || '');
        form.setValue('contactEmail', newCustomer.contactEmail || '');
    };

    // Handle new vendor creation success
    const handleVendorSuccess = (newVendor: any) => {
        // Refresh vendors list
        setVendors(prev => [...prev, newVendor]);
        // Auto-select the new vendor
        if (!selectedVendorIds.includes(newVendor.id)) {
            setSelectedVendorIds([...selectedVendorIds, newVendor.id]);
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        const files = Array.from(e.dataTransfer.files);
        if (files.length > 0) {
            setPendingFiles(prev => [...prev, ...files]);
        }
    };

    const form = useForm({
        resolver: zodResolver(leadSchema),
        defaultValues: {
            companyName: "",
            industry: "",
            companySize: "",
            city: "",
            contactName: "",
            contactTitle: "",
            contactPhone: "",
            contactEmail: "",
            title: "",
            estimatedValue: 0,
            probability: 50,
            source: "",
            expectedCloseDate: new Date(new Date().setMonth(new Date().getMonth() + 3)).toISOString().split('T')[0],
            salesStage: "",
            competitors: "",
            decisionMakers: "",
            salesOwner: "",
            dealType: "",
            businessType: "",
            deliveryModel: "",
            estimatedEffort: 0,
            richDescription: "",
            projectBudget: 0,
            businessCost: 0,
            laborCost: 0,
            otherCost: 0,
            grossProfit: 0,
            profitMargin: 0,
        },
    });
    // Auto-save logic
    const [hasDraft, setHasDraft] = useState(false);

    // Load draft on mount
    useEffect(() => {
        const draft = localStorage.getItem(STORAGE_KEY);
        if (draft) {
            setHasDraft(true);
            try {
                JSON.parse(draft);
            } catch (e) {
                console.error("Failed to parse draft", e);
            }
        }
    }, []);

    const restoreDraft = () => {
        const draft = localStorage.getItem(STORAGE_KEY);
        if (draft) {
            try {
                const parsed = JSON.parse(draft);
                form.reset(parsed);
                setSelectedSource(parsed.source || "");
                setSelectedBusinessType(parsed.businessType || "");
                if (parsed.richDescription) {
                    setRichDescription(parsed.richDescription);
                }
                if (parsed.vendorIds) {
                    setSelectedVendorIds(parsed.vendorIds);
                }
                setHasDraft(false); // Hide the prompt after restoring
                // Also set selectedCustomerId if it was saved (custom logic needed if we saved it)
            } catch (e) {
                console.error("Failed to restore", e);
            }
        }
    };

    const clearDraft = () => {
        localStorage.removeItem(STORAGE_KEY);
        setHasDraft(false);
    };

    // Save to local storage on change
    useEffect(() => {
        const subscription = form.watch((value) => {
            const dataToSave = {
                ...value,
                richDescription, // Include rich text state
                vendorIds: selectedVendorIds
            };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
        });
        return () => subscription.unsubscribe();
    }, [form, richDescription, selectedVendorIds]);

    const onSubmit = async (data: LeadFormValues) => {
        setIsSubmitting(true);
        try {
            // If creating a new customer, create customer first and redirect back to this page
            if (isNewCustomer && !selectedCustomerId) {
                const customer = await api.post("/customers", {
                    companyName: data.companyName,
                    industry: data.industry,
                    companySize: data.companySize,
                    city: (data as any).city,
                    contactName: data.contactName,
                    contactTitle: data.contactTitle,
                    contactPhone: data.contactPhone,
                    contactEmail: data.contactEmail,
                });

                // Clear the form and redirect with the new customer ID
                localStorage.removeItem(STORAGE_KEY);
                
                // Redirect back to the new opportunity page with the new customer selected
                router.push(`/opportunities/new?customerId=${customer.id}`);
                
                setIsSubmitting(false);
                return;
            }

            let customerId: string;

            if (selectedCustomerId && !isNewCustomer) {
                // Use existing customer
                customerId = selectedCustomerId;
            } else {
                // This shouldn't happen, but fallback to creating customer if needed
                const customer = await api.post("/customers", {
                    companyName: data.companyName,
                    industry: data.industry,
                    companySize: data.companySize,
                    city: (data as any).city,
                    contactName: data.contactName,
                    contactTitle: data.contactTitle,
                    contactPhone: data.contactPhone,
                    contactEmail: data.contactEmail,
                });
                customerId = customer.id;
            }

            // Then create opportunity
            const opportunity = await api.post("/opportunities", {
                customerId: customerId,
                title: data.title,
                estimatedValue: data.estimatedValue,
                probability: data.probability,
                sourceId: data.source || null,
                expectedCloseDate: data.expectedCloseDate || undefined,
                salesStage: data.salesStage,
                competitors: data.competitors,
                decisionMakers: data.decisionMakers,
                salesOwner: data.salesOwner,
                dealType: data.dealType,
                deliveryModel: data.deliveryModel,
                estimatedEffort: data.estimatedEffort,
                richDescription: richDescription,
                projectBudget: data.projectBudget,
                businessCost: data.businessCost,
                laborCost: data.laborCost,
                otherCost: data.otherCost,
                grossProfit: data.grossProfit,
                profitMargin: data.profitMargin,
                businessType: data.businessType || null,
                vendorIds: selectedVendorIds.length > 0 ? selectedVendorIds : undefined,
            });

            // Upload pending files
            for (const file of pendingFiles) {
                const formData = new FormData();
                formData.append('file', file);
                await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/opportunities/${opportunity.id}/attachments`, {
                    method: 'POST',
                    body: formData,
                });
            }

            // Clear draft
            localStorage.removeItem(STORAGE_KEY);

            console.log("Opportunity created successfully, navigating to:", `/opportunities/${opportunity.id}`);
            
            // Navigate to the newly created opportunity detail page
            router.push(`/opportunities/${opportunity.id}`);
            
            // Force a hard navigation if soft navigation fails
            setTimeout(() => {
                if (window.location.pathname !== `/opportunities/${opportunity.id}`) {
                    window.location.href = `/opportunities/${opportunity.id}`;
                }
            }, 1000);
        } catch (error) {
            console.error("Failed to create opportunity", error);
            alert("创建失败，请重试");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 p-8">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="mb-6">
                    <Link href="/opportunities" className="flex items-center text-sm text-slate-600 hover:text-slate-900 mb-4">
                        <ArrowLeft className="h-4 w-4 mr-1" />
                        {t("nav.back")}
                    </Link>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">{t("form.title")}</h1>
                    <p className="text-slate-500 mt-1">{t("form.desc")}</p>
                </div>

                {hasDraft && (
                    <div className="mb-6 bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <span className="text-sm">{t("form.draft.detected")}</span>
                        </div>
                        <div className="flex gap-2">
                            <Button size="sm" variant="outline" className="bg-white hover:bg-blue-50 text-blue-600 border-blue-200" onClick={clearDraft}>
                                {t("form.draft.ignore")}
                            </Button>
                            <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white" onClick={restoreDraft}>
                                {t("form.draft.restore")}
                            </Button>
                        </div>
                    </div>
                )}

                <form onSubmit={form.handleSubmit(onSubmit)}>
                    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                        <TabsList className="grid w-full grid-cols-5 mb-6 h-auto gap-1 p-1">
                            <TabsTrigger value="customer" className="h-auto min-h-[64px] px-2 py-2">
                                <div className="flex w-full items-center justify-center gap-2 text-center">
                                    <Building2 className="h-4 w-4 shrink-0" />
                                    <div className="leading-tight">
                                        <div className="text-[13px] font-medium">{splitBilingualLabel(t("form.sections.customer")).primary}</div>
                                        {splitBilingualLabel(t("form.sections.customer")).secondary && (
                                            <div className="text-[11px] text-slate-500 font-normal">{splitBilingualLabel(t("form.sections.customer")).secondary}</div>
                                        )}
                                    </div>
                                </div>
                            </TabsTrigger>
                            <TabsTrigger value="opportunity" className="h-auto min-h-[64px] px-2 py-2">
                                <div className="flex w-full items-center justify-center gap-2 text-center">
                                    <Briefcase className="h-4 w-4 shrink-0" />
                                    <div className="leading-tight">
                                        <div className="text-[13px] font-medium">{splitBilingualLabel(t("form.sections.opportunity")).primary}</div>
                                        {splitBilingualLabel(t("form.sections.opportunity")).secondary && (
                                            <div className="text-[11px] text-slate-500 font-normal">{splitBilingualLabel(t("form.sections.opportunity")).secondary}</div>
                                        )}
                                    </div>
                                </div>
                            </TabsTrigger>
                            <TabsTrigger value="enterprise" className="h-auto min-h-[64px] px-2 py-2">
                                <div className="flex w-full items-center justify-center gap-2 text-center">
                                    <Users className="h-4 w-4 shrink-0" />
                                    <div className="leading-tight">
                                        <div className="text-[13px] font-medium">{splitBilingualLabel(t("form.sections.enterprise")).primary}</div>
                                        {splitBilingualLabel(t("form.sections.enterprise")).secondary && (
                                            <div className="text-[11px] text-slate-500 font-normal">{splitBilingualLabel(t("form.sections.enterprise")).secondary}</div>
                                        )}
                                    </div>
                                </div>
                            </TabsTrigger>
                            <TabsTrigger value="financial" className="h-auto min-h-[64px] px-2 py-2">
                                <div className="flex w-full items-center justify-center gap-2 text-center">
                                    <DollarSign className="h-4 w-4 shrink-0" />
                                    <div className="leading-tight">
                                        <div className="text-[13px] font-medium">{splitBilingualLabel(t("detail.financials")).primary}</div>
                                        {splitBilingualLabel(t("detail.financials")).secondary && (
                                            <div className="text-[11px] text-slate-500 font-normal">{splitBilingualLabel(t("detail.financials")).secondary}</div>
                                        )}
                                    </div>
                                </div>
                            </TabsTrigger>
                            <TabsTrigger value="description" className="h-auto min-h-[64px] px-2 py-2">
                                <div className="flex w-full items-center justify-center gap-2 text-center">
                                    <FileText className="h-4 w-4 shrink-0" />
                                    <div className="leading-tight">
                                        <div className="text-[13px] font-medium">{splitBilingualLabel(t("form.sections.description")).primary}</div>
                                        {splitBilingualLabel(t("form.sections.description")).secondary && (
                                            <div className="text-[11px] text-slate-500 font-normal">{splitBilingualLabel(t("form.sections.description")).secondary}</div>
                                        )}
                                    </div>
                                </div>
                            </TabsTrigger>
                        </TabsList>

                        {/* Customer Information Tab */}
                        <TabsContent value="customer" forceMount>
                            <Card>
                                <CardHeader>
                                    <CardTitle>{t("form.sections.customer")}</CardTitle>
                                    <CardDescription>{t("form.sectionDesc.customer")}</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    {/* Customer Selection Mode */}
                                    <div className="flex gap-4 mb-4">
                                        <Button
                                            type="button"
                                            variant={!isNewCustomer ? "default" : "outline"}
                                            onClick={() => setIsNewCustomer(false)}
                                        >
                                            {t("form.selectExistingCustomer")}
                                        </Button>
                                        <Button
                                            type="button"
                                            variant={isNewCustomer ? "default" : "outline"}
                                            onClick={() => setCustomerDialogOpen(true)}
                                        >
                                            {t("form.createNewCustomer")}
                                        </Button>
                                    </div>

                                    {!isNewCustomer ? (
                                        /* Select Existing Customer */
                                        <div className="space-y-4">
                                            <div>
                                                <Label>{t("form.clientName")} *</Label>
                                                <Select
                                                    value={selectedCustomerId}
                                                    onValueChange={(v) => {
                                                        setSelectedCustomerId(v);
                                                        const customer = customers.find(c => c.id === v);
                                                        if (customer) {
                                                            form.setValue("companyName", customer.companyName);
                                                            form.setValue("industry", customer.industry || "");
                                                            form.setValue("companySize", customer.companySize || "");
                                                            form.setValue("contactName", customer.contactName || "");
                                                            form.setValue("contactTitle", customer.contactTitle || "");
                                                            form.setValue("contactPhone", customer.contactPhone || "");
                                                            form.setValue("contactEmail", customer.contactEmail || "");
                                                        }
                                                    }}
                                                >
                                                    <SelectTrigger className="w-full">
                                                    <SelectValue placeholder={t("form.selectCustomer")} />
                                                </SelectTrigger>
                                                    <SelectContent>
                                                        {customers.map((customer) => (
                                                            <SelectItem key={customer.id} value={customer.id}>
                                                                <div className="flex items-center gap-2">
                                                                    <Building2 className="h-4 w-4 text-slate-400" />
                                                                    <span className="font-medium">{customer.companyName}</span>
                                                                    {customer.industry && (
                                                                        <span className="text-xs text-slate-500">({customer.industry})</span>
                                                                    )}
                                                                </div>
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            </div>

                                            {/* Show selected customer details */}
                                            {selectedCustomerId && (() => {
                                                const customer = customers.find(c => c.id === selectedCustomerId);
                                                if (!customer) return null;
                                                return (
                                                    <div className="p-4 bg-slate-50 rounded-lg border space-y-2">
                                                        <div className="flex items-center gap-2 text-lg font-semibold">
                                                            <Building2 className="h-5 w-5 text-blue-500" />
                                                            {customer.companyName}
                                                        </div>
                                                        <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                                                            {customer.industry && (
                                                                <div><span className="text-slate-500">{t("form.industryLabel")}:</span> {customer.industry}</div>
                                                            )}
                                                            {customer.companySize && (
                                                                <div><span className="text-slate-500">{t("form.sizeLabel")}:</span> {customer.companySize}</div>
                                                            )}
                                                            {customer.contactName && (
                                                                <div><span className="text-slate-500">{t("form.contactLabel")}:</span> {customer.contactName}</div>
                                                            )}
                                                            {customer.contactTitle && (
                                                                <div><span className="text-slate-500">{t("form.titleLabel")}:</span> {customer.contactTitle}</div>
                                                            )}
                                                            {customer.contactPhone && (
                                                                <div><span className="text-slate-500">{t("form.phoneLabel")}:</span> {customer.contactPhone}</div>
                                                            )}
                                                            {customer.contactEmail && (
                                                                <div><span className="text-slate-500">{t("form.emailLabel")}:</span> {customer.contactEmail}</div>
                                                            )}
                                                        </div>
                                                    </div>
                                                );
                                            })()}
                                        </div>
                                    ) : (
                                        /* New Customer Form */
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="col-span-2">
                                                <Label>{t("form.clientName")} *</Label>
                                                <Input {...form.register("companyName")} placeholder={t("form.placeholder.companyName")} />
                                                {form.formState.errors.companyName && (
                                                    <p className="text-sm text-red-500 mt-1">{form.formState.errors.companyName.message}</p>
                                                )}
                                            </div>
                                            <div>
                                                <Label>{t("form.industry")}</Label>
                                                <Controller
                                                    control={form.control}
                                                    name="industry"
                                                    render={({ field }) => (
                                                        <Select value={field.value || undefined} onValueChange={field.onChange}>
                                                    <SelectTrigger><SelectValue placeholder={t("form.placeholder.selectIndustry")} /></SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="银行">银行</SelectItem>
                                                        <SelectItem value="证券">证券</SelectItem>
                                                        <SelectItem value="保险">保险</SelectItem>
                                                        <SelectItem value="基金">基金</SelectItem>
                                                        <SelectItem value="期货交易所">期货交易所</SelectItem>
                                                        <SelectItem value="证券交易所">证券交易所</SelectItem>
                                                        <SelectItem value="电信">电信</SelectItem>
                                                        <SelectItem value="制造业">制造业</SelectItem>
                                                        <SelectItem value="汽车">汽车</SelectItem>
                                                        <SelectItem value="传媒">传媒</SelectItem>
                                                        <SelectItem value="教育">教育</SelectItem>
                                                        <SelectItem value="交通运输">交通运输</SelectItem>
                                                        <SelectItem value="其他">其他</SelectItem>
                                                    </SelectContent>
                                                        </Select>
                                                    )}
                                                />
                                            </div>
                                            <div>
                                                <Label>{t("form.companySize")}</Label>
                                                <Controller
                                                    control={form.control}
                                                    name="companySize"
                                                    render={({ field }) => (
                                                        <Select value={field.value || undefined} onValueChange={field.onChange}>
                                                    <SelectTrigger><SelectValue placeholder={t("form.placeholder.selectSize")} /></SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="中型">中型</SelectItem>
                                                        <SelectItem value="大型">大型</SelectItem>
                                                        <SelectItem value="超大型">超大型</SelectItem>
                                                    </SelectContent>
                                                        </Select>
                                                    )}
                                                />
                                            </div>
                                            <div>
                                                <Label>{t("form.city")}</Label>
                                                <Input {...form.register("city")} placeholder={t("form.cityPlaceholder")} />
                                            </div>
                                            <div>
                                                <Label>{t("form.contactName")}</Label>
                                                <Input {...form.register("contactName")} placeholder={t("form.placeholder.contactName")} />
                                            </div>
                                            <div>
                                                <Label>{t("form.contactTitle")}</Label>
                                                <Input {...form.register("contactTitle")} placeholder={t("form.placeholder.contactTitle")} />
                                            </div>
                                            <div>
                                                <Label>{t("form.contactPhone")}</Label>
                                                <Input {...form.register("contactPhone")} placeholder="+86 138 0000 0000" />
                                            </div>
                                            <div>
                                                <Label>{t("form.contactEmail")}</Label>
                                                <Input {...form.register("contactEmail")} type="email" placeholder="contact@example.com" />
                                            </div>
                                        </div>
                                    )}

                                    <div className="mt-6 border-t pt-6 space-y-3">
                                        <div className="flex items-center gap-2 mb-2">
                                            <Label className="text-base font-medium">{t("form.associatedVendors")}</Label>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setVendorDialogOpen(true)}
                                                className="h-7 text-xs"
                                            >
                                                <Plus className="h-3.5 w-3.5 mr-1" />
                                                新增厂商
                                            </Button>
                                        </div>
                                        <div className="text-sm text-slate-500 mb-2">{t("form.associatedVendorsDesc")}</div>
                                        {selectedVendorIds.length > 0 && (
                                            <div className="flex flex-wrap gap-2 mb-2">
                                                {selectedVendorIds.map(id => {
                                                    const v = vendors.find(item => item.id === id);
                                                    return v ? (
                                                        <div key={id} className="flex items-center gap-1 bg-blue-50 text-blue-700 px-2 py-1 rounded-md text-sm border border-blue-100">
                                                            <span>{v.name}</span>
                                                            <button type="button" onClick={() => setSelectedVendorIds(prev => prev.filter(pid => pid !== id))} className="text-blue-400 hover:text-blue-600">
                                                                <X className="h-3 w-3" />
                                                            </button>
                                                        </div>
                                                    ) : null;
                                                })}
                                            </div>
                                        )}
                                        <Select
                                            onValueChange={(val) => {
                                                if (!selectedVendorIds.includes(val)) {
                                                    setSelectedVendorIds([...selectedVendorIds, val]);
                                                }
                                            }}
                                        >
                                            <SelectTrigger className="w-full">
                                                <SelectValue placeholder={t("form.addVendor")} />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {vendors.filter(v => !selectedVendorIds.includes(v.id)).map(v => (
                                                    <SelectItem key={v.id} value={v.id}>
                                                        {v.name} <span className="text-slate-400 text-xs ml-2">({v.type || '未分类'})</span>
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        {/* Opportunity Details Tab */}
                        <TabsContent value="opportunity" forceMount>
                            <Card>
                                <CardHeader>
                                    <CardTitle>{t("form.sections.opportunity")}</CardTitle>
                                    <CardDescription>{t("form.sectionDesc.opportunity")}</CardDescription>
                                </CardHeader>
                                <CardContent className="grid grid-cols-2 gap-4">
                                    <div className="col-span-2">
                                        <Label>{t("form.projectName")} *</Label>
                                        <Input {...form.register("title")} placeholder={t("form.placeholder.projectName")} />
                                        {form.formState.errors.title && (
                                            <p className="text-sm text-red-500 mt-1">{form.formState.errors.title.message}</p>
                                        )}
                                    </div>
                                    <div>
                                        <Label>{t("form.estValue")}</Label>
                                        <Input {...form.register("estimatedValue")} type="number" placeholder="100000" />
                                    </div>
                                    <div>
                                        <Label>{t("form.probability")}</Label>
                                        <Input {...form.register("probability")} type="number" min="0" max="100" placeholder="50" />
                                    </div>
                                    <div>
                                        <Label className="mb-2">{t("form.source")}</Label>
                                        <Select
                                            value={selectedSource}
                                            onValueChange={(value) => {
                                                setSelectedSource(value);
                                                form.setValue("source", value);
                                            }}
                                        >
                                                    <SelectTrigger>
                                                        <SelectValue placeholder={t("form.placeholder.selectSource")}>
                                                            {SOURCE_OPTIONS.find((option) => option.value === selectedSource)?.label}
                                                        </SelectValue>
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                <SelectItem value="referral">客户推荐</SelectItem>
                                                <SelectItem value="vendor_referral">厂商推荐</SelectItem>
                                                <SelectItem value="bidding_website">招投标网站</SelectItem>
                                                <SelectItem value="partner">合作伙伴</SelectItem>
                                                    </SelectContent>
                                        </Select>
                                    </div>
                                    <div>
                                        <Label>{t("form.closeDate")}</Label>
                                        <Input {...form.register("expectedCloseDate")} type="date" />
                                    </div>
                                    <div>
                                        <Label>{t("form.businessType")}</Label>
                                        <Select
                                            value={selectedBusinessType}
                                            onValueChange={(value) => {
                                                setSelectedBusinessType(value);
                                                form.setValue("businessType", value);
                                            }}
                                        >
                                                    <SelectTrigger>
                                                        <SelectValue placeholder={t("form.placeholder.selectBusinessType")}>
                                                            {selectedBusinessType
                                                                ? t(BUSINESS_TYPE_OPTIONS.find((option) => option.value === selectedBusinessType)?.labelKey || "")
                                                                : undefined}
                                                        </SelectValue>
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                <SelectItem value="PROJECT_DEVELOPMENT">{t("options.businessType.PROJECT_DEVELOPMENT")}</SelectItem>
                                                <SelectItem value="OUTSOURCING">{t("options.businessType.OUTSOURCING")}</SelectItem>
                                                <SelectItem value="PRODUCT_SALES">{t("options.businessType.PRODUCT_SALES")}</SelectItem>
                                                <SelectItem value="CONSULTING">{t("options.businessType.CONSULTING")}</SelectItem>
                                                <SelectItem value="OTHER">{t("options.businessType.OTHER")}</SelectItem>
                                                    </SelectContent>
                                        </Select>
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        {/* Enterprise Details Tab */}
                        <TabsContent value="enterprise" forceMount>
                            <Card>
                                <CardHeader>
                                    <CardTitle>{t("form.sections.enterprise")}</CardTitle>
                                    <CardDescription>{t("form.sectionDesc.enterprise")}</CardDescription>
                                </CardHeader>
                                <CardContent className="grid grid-cols-2 gap-4">
                                    <div>
                                        <Label>{t("form.salesStage")}</Label>
                                        <Controller
                                            control={form.control}
                                            name="salesStage"
                                            render={({ field }) => (
                                                <Select value={field.value || undefined} onValueChange={field.onChange}>
                                            <SelectTrigger><SelectValue placeholder={t("form.placeholder.selectStage")} /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="initial_contact">{t("options.salesStage.initial_contact")}</SelectItem>
                                                <SelectItem value="requirement">{t("options.salesStage.requirement")}</SelectItem>
                                                <SelectItem value="proposal">{t("options.salesStage.proposal")}</SelectItem>
                                                <SelectItem value="negotiation">{t("options.salesStage.negotiation")}</SelectItem>
                                                <SelectItem value="contract">{t("options.salesStage.contract")}</SelectItem>
                                            </SelectContent>
                                                </Select>
                                            )}
                                        />
                                    </div>
                                    <div>
                                        <Label>{t("form.dealType")}</Label>
                                        <Controller
                                            control={form.control}
                                            name="dealType"
                                            render={({ field }) => (
                                                <Select value={field.value || undefined} onValueChange={field.onChange}>
                                            <SelectTrigger><SelectValue placeholder={t("form.placeholder.selectType")} /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="new">{t("options.dealType.new")}</SelectItem>
                                                <SelectItem value="renewal">{t("options.dealType.renewal")}</SelectItem>
                                                <SelectItem value="upsell">{t("options.dealType.upsell")}</SelectItem>
                                            </SelectContent>
                                                </Select>
                                            )}
                                        />
                                    </div>
                                    <div>
                                        <Label>{t("form.salesOwner")}</Label>
                                        <Select
                                            value={form.watch("salesOwner")}
                                            onValueChange={(v) => form.setValue("salesOwner", v)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder={t("form.placeholder.salesOwner")} />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {Object.entries(
                                                    users.reduce((acc, user) => {
                                                        const role = user.role || 'OTHER';
                                                        if (!acc[role]) acc[role] = [];
                                                        acc[role].push(user);
                                                        return acc;
                                                    }, {} as Record<string, any[]>)
                                                ).map(([role, roleUsers]) => (
                                                    <div key={role}>
                                                        <div className="px-2 py-1.5 text-xs font-semibold text-slate-500 bg-slate-50">
                                                            {role === 'SALES' ? t("roles.sales") :
                                                                role === 'PRE_SALES' ? t("roles.preSales") :
                                                                    role === 'MANAGER' ? t("roles.manager") :
                                                                        role === 'COMMERCIAL' ? t("roles.commercial") :
                                                                            role === 'TECHNICAL' ? t("roles.technical") : role}
                                                        </div>
                                                        {(roleUsers as any[]).map((u: any) => (
                                                            <SelectItem key={u.id} value={u.displayName}>
                                                                {u.displayName}
                                                            </SelectItem>
                                                        ))}
                                                    </div>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div>
                                        <Label>{t("form.deliveryModel")}</Label>
                                        <Controller
                                            control={form.control}
                                            name="deliveryModel"
                                            render={({ field }) => (
                                                <Select value={field.value || undefined} onValueChange={field.onChange}>
                                            <SelectTrigger><SelectValue placeholder={t("form.placeholder.selectModel")} /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="onsite">{t("options.deliveryModel.onsite")}</SelectItem>
                                                <SelectItem value="remote">{t("options.deliveryModel.remote")}</SelectItem>
                                                <SelectItem value="hybrid">{t("options.deliveryModel.hybrid")}</SelectItem>
                                            </SelectContent>
                                                </Select>
                                            )}
                                        />
                                    </div>
                                    <div>
                                        <Label>{t("form.estimatedEffort")}</Label>
                                        <Input {...form.register("estimatedEffort")} type="number" placeholder="30" />
                                    </div>
                                    <div>
                                        <Label>{t("form.competitors")}</Label>
                                        <Input {...form.register("competitors")} placeholder={t("form.placeholder.competitors")} />
                                    </div>
                                    <div className="col-span-2">
                                        <Label>{t("form.decisionMakers")}</Label>
                                        <Input {...form.register("decisionMakers")} placeholder={t("form.placeholder.decisionMakers")} />
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        {/* Financial Tab */}
                        <TabsContent value="financial" forceMount>
                            <Card>
                                <CardHeader>
                                    <CardTitle>{t("form.sections.financial")}</CardTitle>
                                    <CardDescription>{t("form.sectionDesc.financial")}</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <Label>{t("detail.projectBudget")}</Label>
                                            <Input
                                                type="number"
                                                {...form.register("projectBudget")}
                                                placeholder="0"
                                                onChange={(e) => {
                                                    form.setValue("projectBudget", Number(e.target.value));
                                                    // Trigger recalculation
                                                    const budget = Number(e.target.value) || 0;
                                                    const businessCost = Number(form.getValues("businessCost")) || 0;
                                                    const laborCost = Number(form.getValues("laborCost")) || 0;
                                                    const otherCost = Number(form.getValues("otherCost")) || 0;
                                                    const totalCost = businessCost + laborCost + otherCost;
                                                    const grossProfit = budget - totalCost;
                                                    const profitMargin = budget > 0 ? Math.round((grossProfit / budget) * 100) : 0;
                                                    form.setValue("grossProfit", grossProfit);
                                                    form.setValue("profitMargin", profitMargin);
                                                }}
                                            />
                                        </div>
                                        <div>
                                            <Label>{t("detail.businessCost")}</Label>
                                            <Input
                                                type="number"
                                                {...form.register("businessCost")}
                                                placeholder="0"
                                                onChange={(e) => {
                                                    form.setValue("businessCost", Number(e.target.value));
                                                    const budget = Number(form.getValues("projectBudget")) || 0;
                                                    const businessCost = Number(e.target.value) || 0;
                                                    const laborCost = Number(form.getValues("laborCost")) || 0;
                                                    const otherCost = Number(form.getValues("otherCost")) || 0;
                                                    const totalCost = businessCost + laborCost + otherCost;
                                                    const grossProfit = budget - totalCost;
                                                    const profitMargin = budget > 0 ? Math.round((grossProfit / budget) * 100) : 0;
                                                    form.setValue("grossProfit", grossProfit);
                                                    form.setValue("profitMargin", profitMargin);
                                                }}
                                            />
                                        </div>
                                        <div>
                                            <Label>{t("detail.laborCost")}</Label>
                                            <Input
                                                type="number"
                                                {...form.register("laborCost")}
                                                placeholder="0"
                                                onChange={(e) => {
                                                    form.setValue("laborCost", Number(e.target.value));
                                                    const budget = Number(form.getValues("projectBudget")) || 0;
                                                    const businessCost = Number(form.getValues("businessCost")) || 0;
                                                    const laborCost = Number(e.target.value) || 0;
                                                    const otherCost = Number(form.getValues("otherCost")) || 0;
                                                    const totalCost = businessCost + laborCost + otherCost;
                                                    const grossProfit = budget - totalCost;
                                                    const profitMargin = budget > 0 ? Math.round((grossProfit / budget) * 100) : 0;
                                                    form.setValue("grossProfit", grossProfit);
                                                    form.setValue("profitMargin", profitMargin);
                                                }}
                                            />
                                        </div>
                                        <div>
                                            <Label>{t("detail.otherCost")}</Label>
                                            <Input
                                                type="number"
                                                {...form.register("otherCost")}
                                                placeholder="0"
                                                onChange={(e) => {
                                                    form.setValue("otherCost", Number(e.target.value));
                                                    const budget = Number(form.getValues("projectBudget")) || 0;
                                                    const businessCost = Number(form.getValues("businessCost")) || 0;
                                                    const laborCost = Number(form.getValues("laborCost")) || 0;
                                                    const otherCost = Number(e.target.value) || 0;
                                                    const totalCost = businessCost + laborCost + otherCost;
                                                    const grossProfit = budget - totalCost;
                                                    const profitMargin = budget > 0 ? Math.round((grossProfit / budget) * 100) : 0;
                                                    form.setValue("grossProfit", grossProfit);
                                                    form.setValue("profitMargin", profitMargin);
                                                }}
                                            />
                                        </div>
                                    </div>

                                    {/* Auto-calculated fields */}
                                    <div className="border-t pt-4">
                                        <div className="text-sm text-slate-500 mb-3">{t("form.autoCalculatedResults")}</div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                                                <Label className="text-green-700">{t("detail.grossProfit")}</Label>
                                                <div className="text-2xl font-bold text-green-600 mt-1">
                                                    ¥{(Number(form.watch("grossProfit")) || 0).toLocaleString()}
                                                </div>
                                                <input type="hidden" {...form.register("grossProfit")} />
                                            </div>
                                            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                                                <Label className="text-blue-700">{t("detail.profitMargin")}</Label>
                                                <div className="text-2xl font-bold text-blue-600 mt-1">
                                                    {(Number(form.watch("profitMargin")) || 0)}%
                                                </div>
                                                <input type="hidden" {...form.register("profitMargin")} />
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        {/* Description Tab with Rich Text Editor */}
                        <TabsContent value="description" forceMount>
                            <Card>
                                <CardHeader>
                                    <CardTitle>{t("form.sections.description")}</CardTitle>
                                    <CardDescription>{t("form.sectionDesc.description")}</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <RichTextEditor
                                        content={richDescription}
                                        onChange={setRichDescription}
                                        placeholder={t("form.richDescriptionPlaceholder")}
                                    />

                                    {/* File Upload Section */}
                                    <div className="border-t pt-4">
                                        <div className="flex items-center justify-between mb-3">
                                            <Label className="text-base font-medium">{t("form.attachments")}</Label>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() => fileInputRef.current?.click()}
                                            >
                                                <Upload className="h-4 w-4 mr-2" />
                                                {t("form.uploadFile")}
                                            </Button>
                                            <input
                                                type="file"
                                                ref={fileInputRef}
                                                className="hidden"
                                                multiple
                                                onChange={(e) => {
                                                    const files = Array.from(e.target.files || []);
                                                    setPendingFiles(prev => [...prev, ...files]);
                                                    e.target.value = ''; // Reset input
                                                }}
                                            />
                                        </div>

                                        {pendingFiles.length > 0 ? (
                                            <div className="space-y-2">
                                                {pendingFiles.map((file, index) => (
                                                    <div key={index} className="flex items-center gap-3 p-3 rounded-lg border bg-slate-50">
                                                        <FileIcon className="h-5 w-5 text-blue-500" />
                                                        <div className="flex-1">
                                                            <div className="font-medium text-sm">{file.name}</div>
                                                            <div className="text-xs text-slate-500">
                                                                {(file.size / 1024).toFixed(1)} KB
                                                            </div>
                                                        </div>
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => {
                                                                setPendingFiles(prev => prev.filter((_, i) => i !== index));
                                                            }}
                                                        >
                                                            <X className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div
                                                className={`text-center py-8 border-2 border-dashed rounded-lg transition-colors cursor-pointer ${isDragging ? 'border-blue-500 bg-blue-50 text-blue-600' : 'text-slate-500 hover:border-slate-400'}`}
                                                onDragOver={handleDragOver}
                                                onDragLeave={handleDragLeave}
                                                onDrop={handleDrop}
                                                onClick={() => fileInputRef.current?.click()}
                                            >
                                                <Upload className="h-8 w-8 mx-auto mb-2 opacity-50" />
                                                <p>{isDragging ? t("form.dragDropActive") : t("form.dragDrop")}</p>
                                                <p className="text-xs mt-1">{t("form.multiFileSupport")}</p>
                                            </div>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>
                    </Tabs>

                    {/* Action Buttons */}
                    <div className="flex justify-end gap-4 mt-6">
                        <Button type="button" variant="outline" onClick={() => router.push("/opportunities")}>
                            {t("form.cancel")}
                        </Button>
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? t("form.creating") : t("form.create")}
                        </Button>
                    </div>
                </form>
            </div>

            {/* Customer Creation Dialog */}
            <CustomerDialog
                open={customerDialogOpen}
                onOpenChange={setCustomerDialogOpen}
                onSuccess={(newCustomer) => {
                    handleCustomerSuccess(newCustomer);
                    setCustomerDialogOpen(false);
                }}
            />

            {/* Vendor Creation Dialog */}
            <VendorDialog
                open={vendorDialogOpen}
                onOpenChange={setVendorDialogOpen}
                onSuccess={(newVendor) => {
                    handleVendorSuccess(newVendor);
                    setVendorDialogOpen(false);
                }}
            />
        </div>
    );
}
