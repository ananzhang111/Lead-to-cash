import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api } from "@/lib/api";
import { useI18n } from "@/lib/i18n/I18nContext";

interface VendorDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    vendor?: any; // If present, it's edit mode
    onSuccess: (vendor: any) => void;
}

export function VendorDialog({ open, onOpenChange, vendor, onSuccess }: VendorDialogProps) {
    const { t } = useI18n();
    const [loading, setLoading] = useState(false);
    const [allVendors, setAllVendors] = useState<any[]>([]);
    const [formData, setFormData] = useState({
        name: "",
        type: "",
        region: "",
        brand: "",
        parentId: "",
        contactName: "",
        contactPhone: "",
        description: "",
    });

    useEffect(() => {
        if (open) {
            api.get("/vendors").then(setAllVendors).catch(console.error);
        }
    }, [open]);

    useEffect(() => {
        if (vendor) {
            setFormData({
                name: vendor.name || "",
                type: vendor.type || "",
                region: vendor.region || "",
                brand: vendor.brand || "",
                parentId: vendor.parentId || "",
                contactName: vendor.contactName || "",
                contactPhone: vendor.contactPhone || "",
                description: vendor.description || "",
            });
        } else {
            setFormData({
                name: "",
                type: "",
                region: "",
                brand: "",
                parentId: "",
                contactName: "",
                contactPhone: "",
                description: "",
            });
        }
    }, [vendor, open]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            // Filter out empty string fields to avoid validation errors
            const submitData: any = { ...formData };
            Object.keys(submitData).forEach(key => {
                if (submitData[key] === '') {
                    delete submitData[key];
                }
            });

            let result;
            if (vendor) {
                result = await api.patch(`/vendors/${vendor.id}`, submitData);
            } else {
                result = await api.post("/vendors", submitData);
            }
            onSuccess(result);
            onOpenChange(false);
        } catch (error) {
            console.error(error);
            alert("Saving failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{vendor ? "编辑厂商" : "新建厂商"}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2 col-span-2">
                            <Label>厂商名称 *</Label>
                            <Input
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                required
                                placeholder="例如：WPS, 东方通, 达蒙"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>类型</Label>
                            <Select
                                value={formData.type}
                                onValueChange={(val) => setFormData({ ...formData, type: val })}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="选择类型" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Middleware">中间件</SelectItem>
                                    <SelectItem value="Database">数据库</SelectItem>
                                    <SelectItem value="OS">操作系统</SelectItem>
                                    <SelectItem value="Office">办公软件</SelectItem>
                                    <SelectItem value="Security">安全</SelectItem>
                                    <SelectItem value="Hardware">硬件</SelectItem>
                                    <SelectItem value="Other">其他</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>品牌/产品</Label>
                                <Input
                                    value={formData.brand}
                                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                                    placeholder="例如：东方通"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>上级厂商</Label>
                                <Select
                                    value={formData.parentId}
                                    onValueChange={(val) => setFormData({ ...formData, parentId: val === "none" ? "" : val })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="选择上级厂商(可选)..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">无</SelectItem>
                                        {allVendors
                                            .filter(v => (!vendor || v.id !== vendor.id)) // Exclude self
                                            .map(v => (
                                                <SelectItem key={v.id} value={v.id}>
                                                    {v.name}
                                                </SelectItem>
                                            ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </div>

                    <div className="border-t pt-4">
                        <h4 className="text-sm font-medium mb-3">联系方式</h4>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>联系人</Label>
                                <Input
                                    value={formData.contactName}
                                    onChange={(e) => setFormData({ ...formData, contactName: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>电话</Label>
                                <Input
                                    value={formData.contactPhone}
                                    onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>备注</Label>
                        <Input
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        />
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                            取消
                        </Button>
                        <Button type="submit" disabled={loading}>
                            {loading ? "保存中..." : "保存"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
