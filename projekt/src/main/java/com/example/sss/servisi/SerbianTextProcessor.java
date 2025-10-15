package com.example.sss.servisi;

import com.example.sss.SerbianStemmer;
import org.springframework.stereotype.Service;

import java.text.Normalizer;
import java.util.*;
import java.util.regex.Pattern;

@Service
public class SerbianTextProcessor {
    /**Rijeci koje se ignorisu toko indeksiranja */
    private static final String[] SERBIAN_STOP_WORDS = {
        "biti", "ne", "jesam", "sam", "jesi", "si", "je", "jesmo", "smo", 
        "jeste", "ste", "jesu", "su", "nijesam", "nisam", "nijesi", "nisi", 
        "nije", "nijesmo", "nismo", "nijeste", "niste", "nijesu", "nisu",
        "budem", "budeš", "bude", "budemo", "budete", "budu", "budes",
        "bih", "bi", "bismo", "biste", "biše", "bise", "bio", "bili", 
        "budimo", "budite", "bila", "bilo", "bile", "ću", "ćeš", "će", 
        "ćemo", "ćete", "neću", "nećeš", "neće", "nećemo", "nećete",
        "cu", "ces", "ce", "cemo", "cete", "necu", "neces", "nece", 
        "necemo", "necete", "mogu", "možeš", "može", "možemo", "možete",
        "mozes", "moze", "mozemo", "mozete", "i", "ili", "a", "ali", "da", "ne",
        "u", "na", "za", "od", "do", "sa", "bez", "preko", "kroz", "između",
        "oko", "oko", "pored", "iznad", "ispod", "između", "van", "unutar"
    };
    //skladistenje stop rijeci 
    private static final Set<String> STOP_WORDS = new HashSet<>(Arrays.asList(SERBIAN_STOP_WORDS));
    
    // Tokenizacija pattern 
    private static final Pattern TOKEN_PATTERN = Pattern.compile("[\\p{L}\\p{M}]+");
    //stemmer koji redukuje rijeci na njihov korijen 
    private final SerbianStemmer stemmer = new SerbianStemmer();

    // Mapiranje karaktera iz cirilice u lati
    private static final char[] CYRILLIC = {
        '\u0410', '\u0411', '\u0412', '\u0413', '\u0414', '\u0402', '\u0415', '\u0416', '\u0417', '\u0418',
        '\u0408', '\u041A', '\u041B', '\u041C', '\u041D', '\u041E', '\u041F', '\u0420', '\u0421', '\u0422',
        '\u040B', '\u0423', '\u0424', '\u0425', '\u0426', '\u0427', '\u0428', '\u0430', '\u0431', '\u0432',
        '\u0433', '\u0434', '\u0452', '\u0435', '\u0436', '\u0437', '\u0438', '\u0458', '\u043A', '\u043B',
        '\u043C', '\u043D', '\u043E', '\u043F', '\u0440', '\u0441', '\u0442', '\u045B', '\u0443', '\u0444',
        '\u0445', '\u0446', '\u0447', '\u0448'
    };

    private static final char[] LATIN = {
        'A', 'B', 'V', 'G', 'D', '\u0110', 'E', '\u017D', 'Z', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'R', 'S',
        'T', '\u0106', 'U', 'F', 'H', 'C', '\u010C', '\u0160', 'a', 'b', 'v', 'g', 'd', '\u0111', 'e', '\u017e',
        'z', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p', 'r', 's', 't', '\u0107', 'u', 'f', 'h', 'c', '\u010d', '\u0161'
    };

    /**
     * Procesiranje rijeci: tokenizacija, konverzija u mala slova, konverzija cirilice u latinicu, brisanje akcenata(normalizacija)
     * uklanjanje sotp rijeci i stemming 
     */
    public String processForSearch(String text) {
        if (text == null || text.trim().isEmpty()) {
            return "";
        }

        List<String> tokens = extractTokens(text);
        
        StringBuilder result = new StringBuilder();
        
        for (String token : tokens) {
            String processed = token.toLowerCase();
            
            processed = cyrillicToLatin(processed);
            
            processed = removeAccents(processed);
            
            if (processed.isEmpty() || STOP_WORDS.contains(processed)) {
                continue;
            }
            
            String stemmed = stemWord(processed);
            if (!stemmed.isEmpty()) {
                if (result.length() > 0) {
                    result.append(" ");
                }
                result.append(stemmed);
            }
        }

        return result.toString();
    }

    /**
     * Procesiranje rijeci za indeksiranje, isto kao za search samo ukljanjanje whitespacea 
     */
    public String processForIndexing(String text) {
        if (text == null || text.trim().isEmpty()) {
            return "";
        }

        String processed = text.trim().replaceAll("\\s+", " ");
        
        List<String> tokens = extractTokens(processed);
        
        StringBuilder result = new StringBuilder();
        
        for (String token : tokens) {
            String normalized = token.toLowerCase();
            
            normalized = cyrillicToLatin(normalized);
            
            normalized = removeAccents(normalized);
            
            if (normalized.isEmpty() || STOP_WORDS.contains(normalized)) {
                continue;
            }
            
            String stemmed = stemWord(normalized);
            if (!stemmed.isEmpty()) {
                if (result.length() > 0) {
                    result.append(" ");
                }
                result.append(stemmed);
            }
        }

        return result.toString();
    }

    
    private List<String> extractTokens(String text) {
        List<String> tokens = new ArrayList<>();
        java.util.regex.Matcher matcher = TOKEN_PATTERN.matcher(text);
        
        while (matcher.find()) {
            String token = matcher.group();
            if (token.length() > 1) { // Skip single characters
                tokens.add(token);
            }
        }
        
        return tokens;
    }


    private String stemWord(String word) {
        if (word == null || word.trim().isEmpty()) {
            return "";
        }
        
        try {
            return stemmer.stem(word);
        } catch (Exception e) {
            return word; // Return original if stemming fails
        }
    }

    //Cirilica u latinicu
    public String cyrillicToLatin(String text) {
        if (text == null) return "";
        
        String result = text;
        
        result = result.replace("\u0409", "LJ");
        result = result.replace("\u040A", "NJ");
        result = result.replace("\u040F", "D\u017D");
        result = result.replace("\u0459", "lj");
        result = result.replace("\u045A", "nj");
        result = result.replace("\u045F", "d\u017E");
        
        for (int i = 0; i < CYRILLIC.length; i++) {
            result = result.replace(CYRILLIC[i], LATIN[i]);
        }
        
        return result;
    }

    /**
     * Uklanjanje akcenata pomocu unicode normalizacije
     */
    public String removeAccents(String text) {
        if (text == null) return "";
        
        String result = text.replace("" + '\u0110', "Dj").replace("" + '\u0111', "dj");
        
        String normalized = Normalizer.normalize(result, Normalizer.Form.NFD);
        StringBuilder sb = new StringBuilder();
        
        for (int i = 0; i < normalized.length(); i++) {
            char c = normalized.charAt(i);
            if (Character.getType(c) != Character.NON_SPACING_MARK) {
                sb.append(c);
            }
        }
        
        return sb.toString();
    }


    public boolean containsCyrillic(String text) {
        if (text == null) return false;
        
        for (char c : text.toCharArray()) {
            if (Character.UnicodeBlock.of(c) == Character.UnicodeBlock.CYRILLIC) {
                return true;
            }
        }
        return false;
    }
}
