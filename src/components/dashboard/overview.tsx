"use client"

import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Bar, BarChart, CartesianGrid, Legend } from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatCurrency } from "@/lib/utils"

const data = [
    {
        name: "Jan",
        total: Math.floor(Math.random() * 5000000) + 1000000,
    },
    {
        name: "Feb",
        total: Math.floor(Math.random() * 5000000) + 1000000,
    },
    {
        name: "Mar",
        total: Math.floor(Math.random() * 5000000) + 1000000,
    },
    {
        name: "Apr",
        total: Math.floor(Math.random() * 5000000) + 1000000,
    },
    {
        name: "May",
        total: Math.floor(Math.random() * 5000000) + 1000000,
    },
    {
        name: "Jun",
        total: Math.floor(Math.random() * 5000000) + 1000000,
    },
]

export function Overview() {
    return (
        <ResponsiveContainer width="100%" height={350}>
            <BarChart data={data}>
                <XAxis
                    dataKey="name"
                    stroke="#888888"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                />
                <YAxis
                    stroke="#888888"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => `Rp${value / 1000000}M`}
                />
                <Bar
                    dataKey="total"
                    fill="#6366f1"
                    radius={[4, 4, 0, 0]}
                />
                <Tooltip
                    cursor={{ fill: 'transparent' }}
                    content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                            return (
                                <div className="rounded-lg border bg-background p-2 shadow-sm">
                                    <div className="grid grid-cols-2 gap-2">
                                        <div className="flex flex-col">
                                            <span className="text-[0.70rem] uppercase text-muted-foreground">
                                                Total
                                            </span>
                                            <span className="font-bold text-muted-foreground">
                                                {formatCurrency(payload[0].value as number)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            )
                        }
                        return null
                    }}
                />
            </BarChart>
        </ResponsiveContainer>
    )
}
