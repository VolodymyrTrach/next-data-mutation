"use server";

import { uploadImage } from "@/lib/cloudinary";
import { storePost, updatePostLikeStatus } from "@/lib/posts";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createPost(prevstate, formData) {
    const title = formData.get('title');
    const image = formData.get('image');
    const content = formData.get('content');

    let errors = [];
    let imageUrl = '';
    if (!title || title.trim().length === 0) {
        errors.push('Title is required.');
    }
    if (!image || image.size === 0) {
        errors.push('Image is required.');
    }
    if (!content || content.trim().length === 0) {
        errors.push('Content is required.');
    }
    if (errors.length > 0) {
        return { errors };
    }
    try {
        imageUrl = await uploadImage(image);
    } catch (error) {
        throw new Error('Image upload failed.');
    }
    await storePost({
        title,
        imageUrl,
        content,
        userId: 1,
    });
    revalidatePath('/', "layout");
    redirect('/feed');
}

export async function togglePostLikeStatus(postId) {
    const userId = 2;
    await updatePostLikeStatus(postId, userId);
    revalidatePath('/feed');
}