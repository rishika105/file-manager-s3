import { ListObjectsV2Command, S3Client } from '@aws-sdk/client-s3';
import { NextRequest, NextResponse } from 'next/server';

const client = new S3Client({
    region: process.env.AWS_REGION ?? 'ap-south-1',
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY as string,
        secretAccessKey: process.env.AWS_ACCESS_SECRET as string,
    },
});

const BUCKET = process.env.S3_BUCKET ?? 's3-ui-bucket8';

export async function GET(request: NextRequest) {
    try {
        const prefix = request.nextUrl.searchParams.get('prefix') ?? undefined;

        const command = new ListObjectsV2Command({
            Bucket: BUCKET,
            Prefix: prefix,
            Delimiter: '/',
        });

        const result = await client.send(command);

        const files = (result.Contents ?? [])
            .filter(e => e.Key && !e.Key.endsWith('/')) // exclude folder placeholders
            .map(e => ({
                Key: e.Key!,
                Size: e.Size ?? 0,
                LastModified: e.LastModified?.toISOString() ?? new Date().toISOString(),
            }));

        const folders = (result.CommonPrefixes ?? [])
            .map(e => e.Prefix)
            .filter(Boolean) as string[];

        return NextResponse.json({ files, folders });
    } catch (error) {
        console.error('[S3 API Error]', error);
        return NextResponse.json(
            { error: 'Failed to list S3 objects', details: String(error) },
            { status: 500 }
        );
    }
}