import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createServerSupabase } from "@/lib/db/supabase-server";

export async function GET(req: Request) {
  try {
    const supabase = await createServerSupabase();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
    });

    if (!dbUser) {
      // Create if missing in Prisma
      const newUser = await prisma.user.create({
        data: {
          id: user.id,
          email: user.email!,
          name: user.user_metadata?.full_name || "User",
        }
      });
      return NextResponse.json(newUser);
    }

    // Decrypt keys (base64 decode) before returning so UI can show placeholder or value
    const rawKeys = dbUser.broker_keys_encrypted as any;
    const decryptedKeys = rawKeys ? {
      alpaca_api_key: rawKeys.alpaca_api_key ? Buffer.from(rawKeys.alpaca_api_key, 'base64').toString('utf-8') : "",
      alpaca_secret_key: rawKeys.alpaca_secret_key ? Buffer.from(rawKeys.alpaca_secret_key, 'base64').toString('utf-8') : "",
      zerodha_api_key: rawKeys.zerodha_api_key ? Buffer.from(rawKeys.zerodha_api_key, 'base64').toString('utf-8') : "",
      zerodha_api_secret: rawKeys.zerodha_api_secret ? Buffer.from(rawKeys.zerodha_api_secret, 'base64').toString('utf-8') : "",
    } : null;

    return NextResponse.json({
      ...dbUser,
      broker_keys: decryptedKeys
    });
  } catch (error) {
    console.error("GET settings error:", error);
    return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const supabase = await createServerSupabase();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { jurisdiction, compliance_tier, subscription_tier, broker_keys } = body;

    // Base64 encode for simple database encryption
    const encryptedKeys = broker_keys ? {
      alpaca_api_key: broker_keys.alpaca_api_key ? Buffer.from(broker_keys.alpaca_api_key).toString('base64') : null,
      alpaca_secret_key: broker_keys.alpaca_secret_key ? Buffer.from(broker_keys.alpaca_secret_key).toString('base64') : null,
      zerodha_api_key: broker_keys.zerodha_api_key ? Buffer.from(broker_keys.zerodha_api_key).toString('base64') : null,
      zerodha_api_secret: broker_keys.zerodha_api_secret ? Buffer.from(broker_keys.zerodha_api_secret).toString('base64') : null,
    } : null;

    const updatedUser = await prisma.user.upsert({
      where: { id: user.id },
      update: {
        jurisdiction: jurisdiction || "US",
        compliance_tier: compliance_tier || "retail",
        subscription_tier: subscription_tier || "free",
        broker_keys_encrypted: encryptedKeys as any,
      },
      create: {
        id: user.id,
        email: user.email!,
        jurisdiction: jurisdiction || "US",
        compliance_tier: compliance_tier || "retail",
        subscription_tier: subscription_tier || "free",
        broker_keys_encrypted: encryptedKeys as any,
      }
    });

    return NextResponse.json(updatedUser);
  } catch (error) {
    console.error("POST settings error:", error);
    return NextResponse.json({ error: "Failed to save settings" }, { status: 500 });
  }
}
