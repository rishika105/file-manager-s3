import { ListObjectsV2Command, S3Client } from "@aws-sdk/client-s3"
import { NextRequest, NextResponse } from "next/server"


const client = new S3Client({
    region: "ap-south-1",
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY as string,
        secretAccessKey: process.env.AWS_ACCESS_SECRET as string
    }
})

export async function GET(request: NextRequest) {
    const prefix = request.nextUrl.searchParams.get('prefix') ?? undefined;

    const command = new ListObjectsV2Command({
        Bucket: 's3-ui-bucket8',
        Prefix: prefix,
        Delimiter: '/',
    });
    const result = await client.send(command);
    console.log(result)

    const rootFiles = result.Contents?.map(e => ({
        Key: e.Key,
        Size: e.Size,
        LastModified: e.LastModified
    })) || [];


    const rootFolders = result.CommonPrefixes?.map(e => (e.Prefix) || []);

    return NextResponse.json({ files: rootFiles, folders: rootFolders })
}