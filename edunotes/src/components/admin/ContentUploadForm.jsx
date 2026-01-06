import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Upload, FileText, X, Loader2, Check } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const GRADES = [5, 6, 7, 8, 9, 10, 11, 12];
const SUBJECTS = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'Hindi', 'Social Studies', 'Computer Science'];
const CONTENT_TYPES = [
    { value: 'notes', label: 'Notes' },
    { value: 'answer_key', label: 'Answer Key' },
    { value: 'bundle', label: 'Bundle' }
];

export default function ContentUploadForm({ onSuccess, editContent }) {
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [formData, setFormData] = useState(editContent || {
        title: '',
        description: '',
        grade: '',
        subject: '',
        chapter: '',
        content_type: 'notes',
        price: '',
        file_url: '',
        thumbnail_url: '',
        is_published: true
    });
    const [file, setFile] = useState(null);
    const [thumbnail, setThumbnail] = useState(null);

    const handleFileSelect = async (e, type) => {
        const selectedFile = e.target.files[0];
        if (!selectedFile) return;

        if (type === 'pdf') {
            setFile(selectedFile);
        } else {
            setThumbnail(selectedFile);
        }
    };

    const uploadFile = async (fileToUpload) => {
        const { file_url } = await base44.integrations.Core.UploadFile({ file: fileToUpload });
        return file_url;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsUploading(true);
        setUploadProgress(10);

        try {
            let fileUrl = formData.file_url;
            let thumbnailUrl = formData.thumbnail_url;

            if (file) {
                setUploadProgress(30);
                fileUrl = await uploadFile(file);
            }

            if (thumbnail) {
                setUploadProgress(60);
                thumbnailUrl = await uploadFile(thumbnail);
            }

            setUploadProgress(80);

            const contentData = {
                ...formData,
                grade: parseInt(formData.grade),
                price: parseFloat(formData.price),
                file_url: fileUrl,
                thumbnail_url: thumbnailUrl
            };

            if (editContent?.id) {
                await base44.entities.Content.update(editContent.id, contentData);
            } else {
                await base44.entities.Content.create(contentData);
            }

            setUploadProgress(100);
            onSuccess();
        } catch (error) {
            console.error('Upload error:', error);
        } finally {
            setIsUploading(false);
            setUploadProgress(0);
        }
    };

    return (
        <Card className="border-0 shadow-xl">
            <CardHeader className="border-b bg-slate-50">
                <CardTitle className="flex items-center gap-2">
                    <Upload className="w-5 h-5 text-indigo-600" />
                    {editContent ? 'Edit Content' : 'Upload New Content'}
                </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="md:col-span-2">
                            <Label>Title *</Label>
                            <Input
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                placeholder="e.g., Chapter 5: Quadratic Equations - Complete Notes"
                                className="mt-1.5"
                                required
                            />
                        </div>

                        <div className="md:col-span-2">
                            <Label>Description</Label>
                            <Textarea
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                placeholder="Brief description of the content..."
                                className="mt-1.5 h-24"
                            />
                        </div>

                        <div>
                            <Label>Grade *</Label>
                            <Select
                                value={formData.grade?.toString()}
                                onValueChange={(v) => setFormData({ ...formData, grade: v })}
                            >
                                <SelectTrigger className="mt-1.5">
                                    <SelectValue placeholder="Select grade" />
                                </SelectTrigger>
                                <SelectContent>
                                    {GRADES.map(g => (
                                        <SelectItem key={g} value={g.toString()}>Grade {g}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div>
                            <Label>Subject *</Label>
                            <Select
                                value={formData.subject}
                                onValueChange={(v) => setFormData({ ...formData, subject: v })}
                            >
                                <SelectTrigger className="mt-1.5">
                                    <SelectValue placeholder="Select subject" />
                                </SelectTrigger>
                                <SelectContent>
                                    {SUBJECTS.map(s => (
                                        <SelectItem key={s} value={s}>{s}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div>
                            <Label>Chapter</Label>
                            <Input
                                value={formData.chapter}
                                onChange={(e) => setFormData({ ...formData, chapter: e.target.value })}
                                placeholder="e.g., Chapter 5"
                                className="mt-1.5"
                            />
                        </div>

                        <div>
                            <Label>Content Type</Label>
                            <Select
                                value={formData.content_type}
                                onValueChange={(v) => setFormData({ ...formData, content_type: v })}
                            >
                                <SelectTrigger className="mt-1.5">
                                    <SelectValue placeholder="Select type" />
                                </SelectTrigger>
                                <SelectContent>
                                    {CONTENT_TYPES.map(t => (
                                        <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div>
                            <Label>Price (₹) *</Label>
                            <Input
                                type="number"
                                min="0"
                                step="1"
                                value={formData.price}
                                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                placeholder="e.g., 99"
                                className="mt-1.5"
                                required
                            />
                        </div>

                        <div>
                            <Label>PDF File {!editContent && '*'}</Label>
                            <div className="mt-1.5">
                                <label className="flex items-center justify-center gap-2 p-4 border-2 border-dashed border-slate-300 rounded-xl hover:border-indigo-400 cursor-pointer transition-colors bg-slate-50">
                                    <input
                                        type="file"
                                        accept=".pdf"
                                        onChange={(e) => handleFileSelect(e, 'pdf')}
                                        className="hidden"
                                    />
                                    {file ? (
                                        <div className="flex items-center gap-2 text-emerald-600">
                                            <Check className="w-5 h-5" />
                                            <span className="truncate max-w-[200px]">{file.name}</span>
                                        </div>
                                    ) : (
                                        <>
                                            <FileText className="w-5 h-5 text-slate-400" />
                                            <span className="text-slate-600">Choose PDF file</span>
                                        </>
                                    )}
                                </label>
                            </div>
                        </div>

                        <div>
                            <Label>Thumbnail Image (Optional)</Label>
                            <div className="mt-1.5">
                                <label className="flex items-center justify-center gap-2 p-4 border-2 border-dashed border-slate-300 rounded-xl hover:border-indigo-400 cursor-pointer transition-colors bg-slate-50">
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => handleFileSelect(e, 'thumbnail')}
                                        className="hidden"
                                    />
                                    {thumbnail ? (
                                        <div className="flex items-center gap-2 text-emerald-600">
                                            <Check className="w-5 h-5" />
                                            <span className="truncate max-w-[200px]">{thumbnail.name}</span>
                                        </div>
                                    ) : (
                                        <>
                                            <Upload className="w-5 h-5 text-slate-400" />
                                            <span className="text-slate-600">Choose image</span>
                                        </>
                                    )}
                                </label>
                            </div>
                        </div>
                    </div>

                    {isUploading && (
                        <div className="relative pt-1">
                            <div className="overflow-hidden h-2 text-xs flex rounded-full bg-slate-200">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${uploadProgress}%` }}
                                    className="bg-indigo-600 rounded-full"
                                />
                            </div>
                            <p className="text-sm text-slate-500 mt-2 text-center">
                                {uploadProgress < 100 ? 'Uploading...' : 'Processing...'}
                            </p>
                        </div>
                    )}

                    <div className="flex justify-end gap-3 pt-4 border-t">
                        <Button
                            type="submit"
                            disabled={isUploading || (!file && !editContent)}
                            className="bg-indigo-600 hover:bg-indigo-700 min-w-[140px]"
                        >
                            {isUploading ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Uploading...
                                </>
                            ) : (
                                <>{editContent ? 'Update' : 'Upload'} Content</>
                            )}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}

