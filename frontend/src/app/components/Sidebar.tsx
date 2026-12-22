"use client"
import { useEffect, useState } from "react";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Settings, ChevronDown, RotateCcw } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux'
import { setTopic, setSubtopic, setCustomTopic, setDifficulty, setLanguage } from "@/redux/slices/preferenceSlice";
import { topics, levels, languages } from "../constants/constant";
import { Input } from "@/components/ui/input";
import { validateCustomTopic } from "@/lib/topicValidation";

function Sidebar() {
    const dispatch = useDispatch();
    const [isCustom, setIsCustom] = useState(false)
    const [customError, setCustomError] = useState<string | null>(null)
    const { selectedTopic, selectedSubtopic, customTopic, selectedLanguage, selectedDifficulty } = useSelector((state: any) => state.preferences)
    const selectedTopicObject = topics.find(t => t.name === selectedTopic);

    useEffect(() => {
        if(selectedTopic === "Custom Topic") {
            setIsCustom(true)
        } else {
            setIsCustom(false)
            setCustomError(null)
        }
    }, [selectedTopic])

    const handleCustomTopicChange = (value: string) => {
        dispatch(setCustomTopic(value))
        if (!value.trim()) {
            setCustomError(null)
            return
        }
        setCustomError(validateCustomTopic(value))
    }

    const resetCustomTopic = () => {
        dispatch(setTopic("Mathematics"))
        dispatch(setSubtopic("Algebra"))
        setCustomError(null)
    }

    return (
        <aside className='w-full shrink-0 rounded-2xl border border-border bg-card p-4 pb-6 md:sticky md:top-20 md:w-72 md:self-start md:rounded-none md:border-0 md:border-r md:bg-transparent md:p-0 md:pb-0 md:pr-6'>
           
            <div className='pt-2 md:pt-4'>
                <div className='flex flex-col'>
                    <h1 className='flex items-center gap-2 text-lg pb-4 font-semibold'><Settings className='text-[10px]' /> Preferences</h1>
                    {isCustom && <div className="relative">
                        <label className="text-sm pb-4 font-medium mt-6">Enter Custom Topic</label>
                        <Input
                            type="text"
                            placeholder="e.g. Renewable energy"
                            value={customTopic}
                            onChange={(event) => handleCustomTopicChange(event.target.value)}
                            className="bg-muted mt-2 pr-8"
                        />
                        <RotateCcw onClick={resetCustomTopic} className="absolute top-0 right-0 h-5 w-5 cursor-pointer" />
                        {customError && <p className="mt-2 text-xs text-destructive">{customError}</p>}
                        {!customError && customTopic.trim() && <p className="mt-2 text-xs text-muted-foreground">This topic will be used to generate your quiz.</p>}
                    </div>}
                    {!isCustom &&
                        <> <label className="text-sm pb-2 font-medium mt-6">Topic</label>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild className="w-full border text-left bg-muted">
                                    <Button variant="outline" className="text-left relative">
                                        {selectedTopic}
                                        <ChevronDown className="absolute right-4" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent>
                                    {topics.map((topic, i) => (
                                        <DropdownMenuItem
                                            className="px-8 py-3 text-sm hover:bg-primary hover:text-white"
                                            key={i}
                                            onClick={() => dispatch(setTopic(topic.name))}
                                        >
                                            {topic.name}
                                        </DropdownMenuItem>
                                    ))}
                                </DropdownMenuContent>
                            </DropdownMenu></>}

                    {!isCustom && <><label className="text-sm pb-2 font-medium mt-6">Subtopic</label>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild className="w-full border text-left bg-muted">
                                <Button variant="outline" className="text-left relative">
                                    {selectedSubtopic || "Select Subtopic"}
                                    <ChevronDown className="absolute right-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                                {selectedTopicObject?.subtopics.map((sub, i) => (
                                    <DropdownMenuItem
                                        className="px-8 py-3 text-sm hover:bg-primary hover:text-white"
                                        key={i}
                                        onClick={() => dispatch(setSubtopic(sub))}
                                    >
                                        {sub}
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu></>}

                    <label className="text-sm pb-2 font-medium mt-6">Difficulty</label>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild className='w-full border text-left bg-muted'>
                            <Button variant="outline" className='text-left relative'>
                                {selectedDifficulty}
                                <ChevronDown className='absolute right-4' />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                            {levels.map((level, i) => (
                                <DropdownMenuItem className="px-8 py-3 text-sm hover:bg-primary hover:text-white" key={i} onClick={() => dispatch(setDifficulty(level))}>
                                    {level}
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                    <label className="text-sm pb-2 font-medium mt-6">Language</label>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild className='w-full border text-left bg-muted'>
                            <Button variant="outline" className='text-left relative'>
                                {selectedLanguage}
                                <ChevronDown className='absolute right-4' />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                            {languages.map((language, i) => (
                                <DropdownMenuItem className="px-8 py-3 text-sm hover:bg-primary hover:text-white" key={i} onClick={() => dispatch(setLanguage(language))}>
                                    {language}
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
        </aside>
    )
}

export default Sidebar
