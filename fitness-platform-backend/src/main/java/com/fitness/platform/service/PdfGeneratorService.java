package com.fitness.platform.service;

import com.fitness.platform.entity.SessionExercise;
import com.fitness.platform.entity.WorkoutProgram;
import com.fitness.platform.entity.WorkoutSession;
import com.itextpdf.io.font.constants.StandardFonts;
import com.itextpdf.kernel.colors.ColorConstants;
import com.itextpdf.kernel.colors.DeviceRgb;
import com.itextpdf.kernel.font.PdfFont;
import com.itextpdf.kernel.font.PdfFontFactory;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.borders.Border;
import com.itextpdf.layout.element.Cell;
import com.itextpdf.layout.element.Paragraph;
import com.itextpdf.layout.element.Table;
import com.itextpdf.layout.properties.TextAlignment;
import com.itextpdf.layout.properties.UnitValue;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PdfGeneratorService {

    private static final DeviceRgb ORANGE_COLOR = new DeviceRgb(249, 115, 22); // #f97316

    public byte[] generateProgramPdf(WorkoutProgram program) {
        try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            PdfWriter writer = new PdfWriter(baos);
            PdfDocument pdf = new PdfDocument(writer);
            Document document = new Document(pdf);

            PdfFont boldFont = PdfFontFactory.createFont(StandardFonts.HELVETICA_BOLD);
            PdfFont regularFont = PdfFontFactory.createFont(StandardFonts.HELVETICA);

            // Header
            Paragraph title = new Paragraph(program.getName())
                    .setFont(boldFont)
                    .setFontSize(24)
                    .setFontColor(ORANGE_COLOR)
                    .setTextAlignment(TextAlignment.CENTER)
                    .setMarginBottom(10);
            document.add(title);

            if (program.getDescription() != null) {
                Paragraph description = new Paragraph(program.getDescription())
                        .setFont(regularFont)
                        .setFontSize(12)
                        .setFontColor(ColorConstants.DARK_GRAY)
                        .setTextAlignment(TextAlignment.CENTER)
                        .setMarginBottom(20);
                document.add(description);
            }

            // Program Stats Table
            Table statsTable = new Table(UnitValue.createPercentArray(4)).useAllAvailableWidth();
            statsTable.setMarginBottom(20);

            String goalText = program.getObjective() != null ? program.getObjective().toString().replace("_", " ")
                    : "General Fitness";
            String durationText = (program.getWeeksDuration() != null ? program.getWeeksDuration() : 8) + " weeks";
            String daysText = String.valueOf(program.getDaysPerWeek());

            addStatCell(statsTable, "Goal", goalText, boldFont, regularFont);
            addStatCell(statsTable, "Duration", durationText, boldFont, regularFont);
            addStatCell(statsTable, "Days/Week", daysText, boldFont, regularFont);
            addStatCell(statsTable, "Level",
                    program.getExperienceLevel() != null ? program.getExperienceLevel().toString() : "Intermediate",
                    boldFont, regularFont);

            document.add(statsTable);

            // Sessions
            Paragraph scheduleTitle = new Paragraph("WEEKLY SCHEDULE")
                    .setFont(boldFont)
                    .setFontSize(16)
                    .setFontColor(ColorConstants.BLACK)
                    .setMarginBottom(15);
            document.add(scheduleTitle);

            List<WorkoutSession> sortedSessions = program.getWorkoutSessions().stream()
                    .sorted(Comparator.comparingInt(WorkoutSession::getDayOfWeek))
                    .toList();

            for (WorkoutSession session : sortedSessions) {
                // Session Header
                String dayName = session.getDayName();
                Paragraph sessionHeader = new Paragraph(dayName + " - " + session.getName())
                        .setFont(boldFont)
                        .setFontSize(14)
                        .setFontColor(ORANGE_COLOR)
                        .setMarginTop(15)
                        .setMarginBottom(5);
                document.add(sessionHeader);

                if (session.getSessionType() != null) {
                    Paragraph focus = new Paragraph("Focus: " + session.getSessionType())
                            .setFont(regularFont)
                            .setFontSize(10)
                            .setFontColor(ColorConstants.GRAY)
                            .setMarginBottom(10);
                    document.add(focus);
                }

                // Exercise Table
                Table exerciseTable = new Table(UnitValue.createPercentArray(new float[] { 3, 1, 1, 1, 1 }))
                        .useAllAvailableWidth()
                        .setMarginBottom(10);

                // Table Header
                exerciseTable.addHeaderCell(createHeaderCell("Exercise", boldFont));
                exerciseTable.addHeaderCell(createHeaderCell("Sets", boldFont));
                exerciseTable.addHeaderCell(createHeaderCell("Reps", boldFont));
                exerciseTable.addHeaderCell(createHeaderCell("Rest", boldFont));
                exerciseTable.addHeaderCell(createHeaderCell("Level", boldFont));

                List<SessionExercise> sortedExercises = session.getSessionExercises().stream()
                        .sorted(Comparator.comparingInt(SessionExercise::getOrderIndex))
                        .toList();

                for (SessionExercise se : sortedExercises) {
                    exerciseTable.addCell(createBodyCell(se.getExercise().getName(), regularFont));
                    exerciseTable.addCell(createBodyCell(String.valueOf(se.getSets()), regularFont));
                    exerciseTable.addCell(createBodyCell(se.getRepsMin() + "-" + se.getRepsMax(), regularFont));
                    exerciseTable.addCell(createBodyCell(se.getRestSeconds() + "s", regularFont));
                    exerciseTable.addCell(createBodyCell(
                            se.getExercise().getDifficultyLevel() != null
                                    ? se.getExercise().getDifficultyLevel().toString()
                                    : "N/A",
                            regularFont));
                }

                document.add(exerciseTable);
            }

            // Footer
            Paragraph footer = new Paragraph("Generated by Fitness Platform")
                    .setFont(regularFont)
                    .setFontSize(10)
                    .setFontColor(ColorConstants.GRAY)
                    .setTextAlignment(TextAlignment.CENTER)
                    .setMarginTop(30);
            document.add(footer);

            document.close();
            return baos.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate PDF: " + e.getMessage(), e);
        }
    }

    private void addStatCell(Table table, String label, String value, PdfFont boldFont, PdfFont regularFont) {
        Cell cell = new Cell()
                .setBorder(Border.NO_BORDER)
                .setPadding(10)
                .setBackgroundColor(new DeviceRgb(245, 245, 245));

        Paragraph labelP = new Paragraph(label)
                .setFont(regularFont)
                .setFontSize(10)
                .setFontColor(ColorConstants.GRAY);
        cell.add(labelP);

        Paragraph valueP = new Paragraph(value.toUpperCase())
                .setFont(boldFont)
                .setFontSize(12)
                .setFontColor(ColorConstants.BLACK);
        cell.add(valueP);

        table.addCell(cell);
    }

    private Cell createHeaderCell(String content, PdfFont font) {
        return new Cell()
                .add(new Paragraph(content).setFont(font).setFontSize(10))
                .setBackgroundColor(ORANGE_COLOR)
                .setFontColor(ColorConstants.WHITE)
                .setTextAlignment(TextAlignment.CENTER)
                .setPadding(5);
    }

    private Cell createBodyCell(String content, PdfFont font) {
        return new Cell()
                .add(new Paragraph(content).setFont(font).setFontSize(10))
                .setTextAlignment(TextAlignment.CENTER)
                .setPadding(5)
                .setBorderLeft(Border.NO_BORDER)
                .setBorderRight(Border.NO_BORDER);
    }
}
