'use client'
import { professorService } from '@/services/professor-service'
import { ProfessorComRelacoes } from '@/types/escola'
import { useRouter } from 'next/navigation'
import { Button } from 'primereact/button'
import { Card } from 'primereact/card'
import { Column } from 'primereact/column'
import { DataTable } from 'primereact/datatable'
import { Toast } from 'primereact/toast'
import { useCallback, useEffect, useRef, useState } from 'react'

export default function DetalhesProfessor({ params }: { params: { id: string } }) {
    const id = Number(params.id)
    const [professor, setProfessor] = useState<ProfessorComRelacoes | null>(null)
    const [carregando, setCarregando] = useState(false)
    const notificacao = useRef<Toast>(null)
    const router = useRouter()

    const buscarProfessor = useCallback(async () => {
        setCarregando(true)
        try {
            const professorApi = await professorService.buscarPorId(id)
            setProfessor(professorApi)
        } catch {
            notificacao.current?.show({
                summary: 'Erro ao carregar os dados!',
                severity: 'warn',
                detail: 'Não foi possível carregar os dados do professor.'
            })
        } finally {
            setCarregando(false)
        }
    }, [id])

    useEffect(() => {
        buscarProfessor()
    }, [buscarProfessor])

    return (
        <div>
            <Toast ref={notificacao} />
            <section className="flex justify-content-between align-items-center">
                <h3 className="m-0">Professor {professor?.nome}</h3>
                <div className="flex gap-2">
                    <Button
                        icon="pi pi-arrow-left"
                        label="Voltar"
                        severity="secondary"
                        outlined
                        onClick={() => router.push('/professores')}
                    />
                    <Button icon="pi pi-pencil" label="Editar" outlined onClick={() => router.push(`/professores/${id}/editar`)} />
                </div>
            </section>

            <div className="grid my-3">
                <div className="col-12 md:col-4">
                    <Card title="Dados pessoais" className="h-full">
                        <p className="m-0 font-semibold">Matrícula: {professor?.matricula ?? '-'}</p>
                        <p className="m-0 text-color-secondary">{professor?.email ?? '-'}</p>
                        <p className="m-0 text-color-secondary">
                            Nascimento: {professor ? new Date(professor.nascimento).toLocaleDateString('pt-BR', { timeZone: 'UTC' }) : '-'}
                        </p>
                    </Card>
                </div>
                <div className="col-12 md:col-4">
                    <Card title="Cursos" className="h-full">
                        <p className="m-0 font-semibold">{professor ? professor.cursos.length : '-'}</p>
                        <p className="m-0 text-color-secondary">
                            {professor && professor.cursos.length > 0
                                ? professor.cursos.map((curso) => curso.nome).join(', ')
                                : 'nenhum curso'}
                        </p>
                    </Card>
                </div>
                <div className="col-12 md:col-4">
                    <Card title="Turmas" className="h-full">
                        <p className="m-0 font-semibold">{professor ? professor.turmas.length : '-'}</p>
                        <p className="m-0 text-color-secondary">sob responsabilidade</p>
                    </Card>
                </div>
            </div>

            <h4>Turmas do professor</h4>
            <DataTable
                emptyMessage="O professor não tem nenhuma turma"
                value={professor?.turmas}
                loading={carregando}
                size="small"
                rowHover
                rowClassName={() => 'cursor-pointer'}
                onRowClick={(evento) => router.push(`/turmas/${evento.data.id}`)}
            >
                <Column header="Turma" field="nome"></Column>
                <Column header="Disciplina" body={(turma) => turma.disciplina.nome}></Column>
                <Column header="Código da disciplina" body={(turma) => turma.disciplina.codigo}></Column>
            </DataTable>
        </div>
    )
}
