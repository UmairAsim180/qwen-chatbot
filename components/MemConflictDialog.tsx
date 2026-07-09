
import React, { useEffect, useState } from 'react'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from './ui/alert-dialog'
import { IConflicts } from "@/app/types"
import { Button } from './ui/button'


const MemConflictDialog = ({ conflicts, isAlertOpen, setAlertOpen }: { conflicts: IConflicts[], isAlertOpen: boolean, setAlertOpen: React.Dispatch<React.SetStateAction<boolean>> }) => {
    const [currConflict, setCurrConflict] = useState<number>(0)
    const conflict = conflicts[currConflict]
    const handleButtons = async (action: string) => {
        switch (action) {
            case 'update':
                await fetch("/api/memory/deactivate", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        memoryId: conflict.oldMemoryId,
                        fact: conflict.oldFact,
                    }),
                })
                break;
            case 'keep_old':
                await fetch("/api/memory/deactivate", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        memoryId: null,
                        fact: conflict.newFact,
                    }),
                })
                break;
            case 'keep_both':
                // remove first from conflicts

                break;
            default:
                break;
        }
        if (currConflict == (conflicts.length - 1))
            setAlertOpen(false)
        else
            setCurrConflict((prev) => (prev + 1) < conflicts.length ? prev + 1 : 0)
    }
    useEffect(() => {
        console.log("Conflict: Dialog ")
        console.log(conflict)
        console.log("Array: Dialog ")
        console.log(conflicts)
    }, [conflict, conflicts])

    return (
        <AlertDialog open={isAlertOpen}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Mira noticed something different in your memory</AlertDialogTitle>
                    <AlertDialogDescription>
                        {/* show 1 of 1 */}
                        <div className='flex flex-col gap-2'>
                            <p>{`${currConflict + 1} of ${conflicts.length}`}</p>
                            <p className='text-sm text-foreground/80 decoration-muted-foreground/40'><span className='font-semiboldmt-0.5 shrink-0 text-xs font-medium uppercase tracking-wide text-muted-foreground/60'>Old Memory: </span>{conflict.oldFact}</p>
                            <p className='text-sm text-foreground/80 decoration-muted-foreground/40'><span className='font-semiboldmt-0.5 shrink-0 text-xs font-medium uppercase tracking-wide text-muted-foreground/60'>New Memory: </span>{conflict.newFact}</p>
                            <p className="mt-3">Which one should I remember?</p>
                        </div>
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <Button onClick={() => handleButtons('update')} variant={'default'}>Update</Button>
                    <Button onClick={() => handleButtons('keep_old')} variant={'secondary'}>Keep the old one</Button>
                    <Button onClick={() => handleButtons('keep_both')} className='text-muted-foreground' variant={'ghost'}>Keep Both</Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}

export default MemConflictDialog